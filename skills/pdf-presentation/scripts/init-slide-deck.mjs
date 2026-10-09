import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const skillDir = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const options = {
    target: null,
    title: 'Presentation Title',
    section: 'Section',
    logo: null,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = argv[index + 1];

    switch (arg) {
      case '--target':
        options.target = next;
        index += 1;
        break;
      case '--title':
        options.title = next;
        index += 1;
        break;
      case '--section':
        options.section = next;
        index += 1;
        break;
      case '--logo':
        options.logo = next;
        index += 1;
        break;
      default:
        break;
    }
  }

  if (!options.target) {
    throw new Error('Missing required argument: --target');
  }

  return options;
}

function createPackageJson() {
  return JSON.stringify(
    {
      name: 'html-slide-deck',
      private: true,
      type: 'module',
      scripts: {
        pdf: 'node ./scripts/render-slides-to-pdf.mjs --deck . --mode vector',
      },
      dependencies: {
        puppeteer: '^24.9.0',
      },
    },
    null,
    2,
  );
}

function logoFileName(logoPath) {
  if (!logoPath) return 'logo.svg';
  const ext = path.extname(logoPath).toLowerCase() || '.png';
  return `logo${ext}`;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const targetDir = path.resolve(options.target);
  const pagesDir = path.join(targetDir, 'pages');
  const assetsDir = path.join(pagesDir, 'assets');
  const fontsDir = path.join(assetsDir, 'fonts');
  const scriptsDir = path.join(targetDir, 'scripts');
  const distDir = path.join(targetDir, 'dist');
  const templatePath = path.join(skillDir, 'assets', 'slide-template.html');
  const defaultLogoPath = path.join(skillDir, 'assets', 'logo-placeholder.svg');
  const rendererPath = path.join(skillDir, 'scripts', 'render-html-slides-to-pdf.mjs');
  const pagePath = path.join(pagesDir, 'page-01.html');
  const logoName = logoFileName(options.logo);
  const logoSource = options.logo ? path.resolve(options.logo) : defaultLogoPath;

  await mkdir(pagesDir, { recursive: true });
  await mkdir(assetsDir, { recursive: true });
  await mkdir(fontsDir, { recursive: true });
  await mkdir(scriptsDir, { recursive: true });
  await mkdir(distDir, { recursive: true });

  const template = await readFile(templatePath, 'utf8');
  const slideHtml = template
    .replaceAll('__TITLE__', options.title)
    .replaceAll('__SECTION__', options.section)
    .replaceAll('__LOGO_PATH__', `./assets/${logoName}`);

  await writeFile(pagePath, slideHtml);
  await copyFile(logoSource, path.join(assetsDir, logoName));
  await copyFile(rendererPath, path.join(scriptsDir, 'render-slides-to-pdf.mjs'));
  await writeFile(path.join(targetDir, 'package.json'), createPackageJson());
  await writeFile(path.join(targetDir, '.gitignore'), 'node_modules/\ndist/\n');

  process.stdout.write(`Created slide deck at ${targetDir}\n`);
  process.stdout.write('Next steps:\n');
  process.stdout.write(`1. cd ${targetDir}\n`);
  process.stdout.write('2. npm install\n');
  process.stdout.write('3. npm run pdf\n');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
