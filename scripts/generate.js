const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');

// Configuration
const INBOX_DIR = path.join(__dirname, '../content/inbox');
const DATA_DIR = path.join(__dirname, '../data');
const OUTPUT_DIR = path.join(__dirname, '../public/portfolio');
const PUBLIC_DIR = path.join(__dirname, '../public');
const WIDTHS = [768, 1280, 1920, 2560];
const FORMATS = [
  { ext: 'webp', quality: 75 },
  { ext: 'jpg', quality: 80 }
];

// Helper: Parse image tag from filename (-main, -avant, -apres)
function parseImageTag(filename) {
  const name = path.parse(filename).name;
  const match = name.match(/^(.+)-(main|avant|apres)$/i);
  if (match) {
    return { groupName: match[1].toLowerCase().replace(/[^a-z0-9]+/g, '_'), tag: match[2].toLowerCase() };
  }
  return { groupName: null, tag: null };
}

// Helper: Organize images into display groups (main first, avant/apres paired, then normal)
function organizeImages(images) {
  const mainImages = [];
  const avantApresMap = {};
  const normal = [];

  for (const img of images) {
    if (img.tag === 'main') {
      mainImages.push(img);
    } else if (img.tag === 'avant' || img.tag === 'apres') {
      if (!avantApresMap[img.groupName]) avantApresMap[img.groupName] = {};
      avantApresMap[img.groupName][img.tag] = img;
    } else {
      normal.push(img);
    }
  }

  const groups = [];
  for (const img of mainImages) groups.push({ type: 'single', images: [img] });
  for (const [, pair] of Object.entries(avantApresMap)) {
    if (pair.avant && pair.apres) {
      groups.push({ type: 'comparison', avant: pair.avant, apres: pair.apres });
    } else {
      const img = pair.avant || pair.apres;
      groups.push({ type: 'single', images: [img] });
    }
  }
  for (const img of normal) groups.push({ type: 'single', images: [img] });

  return groups;
}

// Helper: Create slug from filename
function createSlug(filename) {
  const date = new Date().toISOString().split('T')[0];
  const name = path.parse(filename).name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${date}_${name}`;
}

// Helper: Process single image
async function processImage(inputPath, outputDir, basename) {
  const results = [];

  // Load image and get metadata
  const image = sharp(inputPath);
  const metadata = await image.metadata();

  // Auto-rotate based on EXIF and strip metadata
  image.rotate().withMetadata();

  // Process each width and format
  for (const width of WIDTHS) {
    const resized = image.clone().resize(width, null, {
      withoutEnlargement: true,
      fit: 'inside'
    });

    for (const format of FORMATS) {
      const filename = `${basename}_${width}.${format.ext}`;
      const outputPath = path.join(outputDir, filename);

      if (format.ext === 'avif') {
        await resized.avif({ quality: format.quality }).toFile(outputPath);
      } else if (format.ext === 'webp') {
        await resized.webp({ quality: format.quality }).toFile(outputPath);
      } else if (format.ext === 'jpg') {
        await resized.jpeg({ quality: format.quality }).toFile(outputPath);
      }

      results.push({ width, format: format.ext, filename });
    }
  }

  // Get dimensions for the default size (1280)
  const resizedMeta = await sharp(inputPath)
    .rotate()
    .resize(1280, null, { withoutEnlargement: true, fit: 'inside' })
    .metadata();

  return {
    results,
    width: resizedMeta.width,
    height: resizedMeta.height
  };
}

// Helper: Generate srcset for an image
function generateSrcset(basename, format) {
  return WIDTHS
    .map(w => `images/${basename}_${w}.${format} ${w}w`)
    .join(', ');
}

// Helper: Generate a single <picture> element
function generatePictureHTML(img, title, index, sizes) {
  const webpSrcset = generateSrcset(img.basename, 'webp');
  const jpgSrcset = generateSrcset(img.basename, 'jpg');
  const badgeHTML = img.tag === 'avant' ? '<span class="badge badge-avant">Avant</span>'
    : img.tag === 'apres' ? '<span class="badge badge-apres">Apres</span>'
    : '';

  return `
        ${badgeHTML}
        <picture>
          <source type="image/webp" srcset="${webpSrcset}" sizes="${sizes}">
          <img
            src="images/${img.basename}_1280.jpg"
            srcset="${jpgSrcset}"
            sizes="${sizes}"
            alt="${title} - Photo ${index + 1}"
            loading="lazy"
            width="${img.width}"
            height="${img.height}"
            class="project-grid-image"
          >
        </picture>`;
}

// Helper: Generate HTML for a single project
function generateProjectHTML(projectData) {
  const { slug, title, description, images } = projectData;
  const groups = organizeImages(images);

  let photoIndex = 0;
  const imageElements = groups.map(group => {
    if (group.type === 'comparison') {
      const avantHTML = generatePictureHTML(group.avant, title, ++photoIndex, '(max-width: 768px) 100vw, 25vw');
      const apresHTML = generatePictureHTML(group.apres, title, ++photoIndex, '(max-width: 768px) 100vw, 25vw');
      return `
      <div class="comparison-pair">
        <div class="comparison-item">${avantHTML}</div>
        <div class="comparison-item">${apresHTML}</div>
      </div>`;
    }
    const img = group.images[0];
    return `
      <div class="project-grid-item">${generatePictureHTML(img, title, ++photoIndex, '(max-width: 768px) 100vw, 50vw')}</div>`;
  }).join('\n');

  const descriptionHTML = description ? `
      <div class="project-intro">
        <p>${description}</p>
      </div>` : '';

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - Imag'In Décoration</title>
  <meta name="description" content="${description || 'Portfolio de peinture décorative - ' + title}">
  <meta name="robots" content="index, follow">
  <link rel="stylesheet" href="../../styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600&display=swap" rel="stylesheet">
</head>
<body>
  <header class="site-header">
    <div class="container">
      <div class="header-content">
        <a href="../../index.html" class="logo">Imag'In</a>
        <nav class="main-nav">
          <a href="../../index.html">Portfolio</a>
          <a href="../../index.html#contact">Contact</a>
        </nav>
      </div>
    </div>
  </header>

  <main class="single-project">
    <div class="project-header">
      <div class="container-large">
        <h1 class="single-project-title">${title}</h1>
        ${descriptionHTML}
      </div>
    </div>

    <div class="container-large">
      <div class="project-gallery-grid">
        ${imageElements}
      </div>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container">
      <p>&copy; ${new Date().getFullYear()} Imag'In - Peinture décorative</p>
    </div>
  </footer>
</body>
</html>`;
}

// Helper: Generate main index.html
function generateMainHTML(projects, presentation) {
  const projectCards = projects.map(project => {
    const thumbnail = project.images[0];
    return `
      <a href="portfolio/${project.slug}/index.html" class="portfolio-card">
        <div class="card-image">
          <picture>
            <source type="image/webp" srcset="portfolio/${project.slug}/images/${thumbnail.basename}_768.webp 768w, portfolio/${project.slug}/images/${thumbnail.basename}_1280.webp 1280w">
            <img
              src="portfolio/${project.slug}/images/${thumbnail.basename}_1280.jpg"
              srcset="portfolio/${project.slug}/images/${thumbnail.basename}_768.jpg 768w, portfolio/${project.slug}/images/${thumbnail.basename}_1280.jpg 1280w"
              sizes="(max-width: 768px) 100vw, 50vw"
              alt="${project.title}"
              loading="lazy"
              width="${thumbnail.width}"
              height="${thumbnail.height}"
            >
          </picture>
          <div class="card-overlay">
            <h3 class="card-title">${project.title}</h3>
          </div>
        </div>
      </a>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Imag'In - Peinture Décorative & Rénovation</title>
  <meta name="description" content="Imag'In met ses 30 années d'expérience à votre service pour rendre vos espaces uniques et authentiques. Peinture intérieure, extérieure, effets décoratifs.">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="https://www.imagin-deco.be/">
  <link rel="stylesheet" href="styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600&display=swap" rel="stylesheet">
</head>
<body>
  <header class="site-header">
    <div class="container">
      <div class="header-content">
        <h1 class="logo">Imag'In</h1>
        <nav class="main-nav">
          <a href="#portfolio">Portfolio</a>
          <a href="#contact">Contact</a>
        </nav>
      </div>
    </div>
  </header>

  <div class="split-container">
    <!-- Left side: Scrollable portfolio -->
    <div class="split-left">
      <section id="portfolio" class="portfolio-section">
        <div class="masonry-grid-main">
          ${projectCards}
        </div>
      </section>

      <section id="contact" class="contact-section">
        <div class="contact-content">
          <h2 class="section-title">Contact</h2>
          <p>Pour toute demande de devis ou information :</p>
          <p class="contact-email"><strong>contact@imagin-deco.be</strong></p>
        </div>
      </section>
    </div>

    <!-- Right side: Fixed presentation -->
    <div class="split-right">
      <div class="hero-content">
        <h2 class="hero-title">Peinture<br>Décorative<br>&<br>Décoration</h2>
        <div class="hero-text">
          ${presentation.split('\n\n').map(p => `<p>${p}</p>`).join('\n')}
        </div>
        <a href="#contact" class="read-more">Contact</a>
      </div>
    </div>
  </div>

  <footer class="site-footer">
    <div class="container">
      <p>&copy; ${new Date().getFullYear()} Imag'In - Peinture décorative</p>
    </div>
  </footer>
</body>
</html>`;
}

// Helper: Generate sitemap.xml
function generateSitemap(projects) {
  const baseUrl = 'https://www.imagin-deco.be';
  const urls = [
    { loc: baseUrl, priority: '1.0' },
    ...projects.map(p => ({
      loc: `${baseUrl}/portfolio/${p.slug}/`,
      priority: '0.8'
    }))
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>
    <loc>${url.loc}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <priority>${url.priority}</priority>
  </url>`).join('\n')}
</urlset>`;
}

// Helper: Process projects from data/ folder
async function processDataFolder() {
  const projects = [];

  try {
    const entries = await fs.readdir(DATA_DIR, { withFileTypes: true });

    for (const entry of entries) {
      // Skip if not a directory or if it's a video folder
      if (!entry.isDirectory() || entry.name.toLowerCase().includes('video')) {
        continue;
      }

      const projectPath = path.join(DATA_DIR, entry.name);
      const files = await fs.readdir(projectPath);

      // Find images and text file
      const imageFiles = files.filter(f => /\.(jpg|jpeg|png)$/i.test(f));
      const textFiles = files.filter(f => f.endsWith('.txt'));

      if (imageFiles.length === 0) {
        continue; // Skip if no images
      }

      // Read title and description from text file
      let title = entry.name;
      let description = '';

      if (textFiles.length > 0) {
        try {
          const textContent = await fs.readFile(path.join(projectPath, textFiles[0]), 'utf-8');
          const lines = textContent.trim().split('\n').filter(l => l.trim());
          if (lines.length > 0) {
            title = lines[0].trim();
            if (lines.length > 1) {
              description = lines.slice(1).join(' ').trim();
            }
          }
        } catch (e) {
          console.log(`   ⚠️  Could not read ${textFiles[0]}`);
        }
      }

      // Create slug from folder number and title (limit length for Windows)
      const folderNum = entry.name.match(/^\d+/)?.[0] || '';
      let titleSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      // Limit slug length to avoid Windows path issues (max 50 chars)
      if (titleSlug.length > 50) {
        titleSlug = titleSlug.substring(0, 50).replace(/-+$/, '');
      }

      const slug = folderNum ? `${folderNum}-${titleSlug}` : titleSlug;

      const projectDir = path.join(OUTPUT_DIR, slug);
      const imagesDir = path.join(projectDir, 'images');

      // Create directories
      await fs.mkdir(imagesDir, { recursive: true });

      console.log(`\n📂 Processing project: ${title}`);

      // Process all images
      const processedImages = [];
      for (const imageFile of imageFiles) {
        const inputPath = path.join(projectPath, imageFile);
        const basename = path.parse(imageFile).name.replace(/[^a-z0-9]+/gi, '_');
        const { groupName, tag } = parseImageTag(imageFile);

        console.log(`   📸 ${imageFile}${tag ? ` [${tag}]` : ''}`);

        try {
          const { width, height } = await processImage(inputPath, imagesDir, basename);
          processedImages.push({ basename, width, height, tag, groupName });
        } catch (error) {
          console.log(`   ❌ Error processing ${imageFile}: ${error.message}`);
        }
      }

      // Sort: -main images first (used as thumbnail on index.html)
      processedImages.sort((a, b) => {
        if (a.tag === 'main' && b.tag !== 'main') return -1;
        if (a.tag !== 'main' && b.tag === 'main') return 1;
        return 0;
      });

      if (processedImages.length > 0) {
        projects.push({
          slug,
          title,
          description,
          images: processedImages,
          order: parseInt(folderNum) || 999
        });

        console.log(`   ✅ ${processedImages.length} images processed`);
      }
    }

    // Sort projects by order
    projects.sort((a, b) => a.order - b.order);

  } catch (error) {
    console.log(`⚠️  Could not process data/ folder: ${error.message}`);
  }

  return projects;
}

// Main function
async function main() {
  console.log('🚀 Starting image processing and site generation...\n');

  try {
    let projects = [];

    // Check if inbox has files
    const files = await fs.readdir(INBOX_DIR);
    const imageFiles = files.filter(f => /\.(jpg|jpeg|png)$/i.test(f));

    // Process inbox images (if any)
    if (imageFiles.length > 0) {
      console.log(`📥 Processing ${imageFiles.length} new photos from inbox...\n`);

      for (const file of imageFiles) {
        const slug = createSlug(file);
        const projectDir = path.join(OUTPUT_DIR, slug);
        const imagesDir = path.join(projectDir, 'images');

        // Create directories
        await fs.mkdir(imagesDir, { recursive: true });

        // Process image
        const inputPath = path.join(INBOX_DIR, file);
        const basename = path.parse(file).name.replace(/[^a-z0-9]+/gi, '_');

        console.log(`📸 Processing: ${file}`);
        const { width, height } = await processImage(inputPath, imagesDir, basename);

        projects.push({
          slug,
          title: path.parse(file).name.replace(/[_-]/g, ' '),
          description: '',
          images: [{ basename, width, height }],
          order: 0
        });

        console.log(`   ✅ Generated ${WIDTHS.length * FORMATS.length} variants\n`);
      }
    }

    // Process existing projects from data/ folder
    console.log('📂 Processing existing projects from data/ folder...\n');
    const dataProjects = await processDataFolder();
    projects = [...projects, ...dataProjects];

    // Read presentation text
    let presentation = 'Peinture décorative professionnelle';
    try {
      const rawText = await fs.readFile(path.join(__dirname, '../data/presentation.txt'), 'utf-8');
      // Remove the "Texte présentation" header and clean up the text
      presentation = rawText
        .replace(/^Texte présentation\s*/i, '')
        .trim();
    } catch (e) {
      console.log('⚠️  presentation.txt not found, using default');
    }

    // Generate HTML files
    console.log('📝 Generating HTML files...\n');

    // Generate project pages
    for (const project of projects) {
      const html = generateProjectHTML(project);
      const htmlPath = path.join(OUTPUT_DIR, project.slug, 'index.html');
      await fs.writeFile(htmlPath, html);
      console.log(`   ✅ Created: portfolio/${project.slug}/index.html`);
    }

    // Generate main index
    const mainHTML = generateMainHTML(projects, presentation);
    await fs.writeFile(path.join(PUBLIC_DIR, 'index.html'), mainHTML);
    console.log('   ✅ Created: index.html');

    // Generate sitemap
    const sitemap = generateSitemap(projects);
    await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemap);
    console.log('   ✅ Created: sitemap.xml\n');

    // Clean inbox (only if we processed images)
    if (imageFiles.length > 0) {
      for (const file of imageFiles) {
        await fs.unlink(path.join(INBOX_DIR, file));
      }
      console.log('🧹 Cleaned inbox directory\n');
    }

    console.log(`\n✅ Done!`);
    console.log(`   Total projects: ${projects.length}`);
    console.log(`   New photos: ${imageFiles.length}`);
    console.log(`   Site ready in public/ directory\n`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Run
main();
