import { createServer } from 'node:http';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

import puppeteer from 'puppeteer';

const PRINT_SAFE_CSS = `
  @page {
    size: var(--slide-width, 1280px) var(--slide-height, 720px);
    margin: 0;
  }

  @media print {
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body:not(.pdf-deck-mode) {
      width: var(--slide-width, 1280px) !important;
      height: var(--slide-height, 720px) !important;
      overflow: hidden !important;
    }

    body.pdf-deck-mode {
      width: auto !important;
      height: auto !important;
      overflow: visible !important;
    }

    *, *::before, *::after {
      animation: none !important;
      transition: none !important;
      box-shadow: none !important;
      text-shadow: none !important;
      filter: none !important;
      backdrop-filter: none !important;
      outline: none !important;
      caret-color: transparent !important;
    }

    *:hover,
    *:focus,
    *:active {
      transform: none !important;
      filter: none !important;
    }

    thead,
    [style*="position: sticky"],
    [style*="position:sticky"] {
      position: static !important;
      top: auto !important;
    }

    body:not(.pdf-deck-mode) > * {
      visibility: hidden !important;
    }

    body:not(.pdf-deck-mode) .slide-container,
    body:not(.pdf-deck-mode) .slide-container * {
      visibility: visible !important;
    }

    body.pdf-deck-mode > * {
      visibility: hidden !important;
    }

    body.pdf-deck-mode .pdf-deck,
    body.pdf-deck-mode .pdf-deck * {
      visibility: visible !important;
    }

    body.pdf-deck-mode .pdf-slide-page {
      width: var(--slide-width, 1280px) !important;
      height: var(--slide-height, 720px) !important;
      overflow: hidden !important;
      position: relative !important;
      break-after: page !important;
      page-break-after: always !important;
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }

    body.pdf-deck-mode .pdf-slide-page:last-child {
      break-after: auto !important;
      page-break-after: auto !important;
    }

    .slide-container {
      width: var(--slide-width, 1280px) !important;
      height: var(--slide-height, 720px) !important;
      overflow: hidden !important;
      position: relative !important;
      break-inside: avoid !important;
      page-break-inside: avoid !important;
      contain: layout paint !important;
    }

    table {
      table-layout: fixed !important;
    }

    thead {
      display: table-header-group !important;
    }

    tbody tr,
    .content-wrapper,
    .summary-row,
    .sidebar {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }
  }
`;

function parseArgs(argv) {
  const options = {
    deck: process.cwd(),
    pages: 'pages',
    output: null,
    width: 1280,
    height: 720,
    mode: 'vector',
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = argv[index + 1];

    switch (arg) {
      case '--deck':
        options.deck = next;
        index += 1;
        break;
      case '--pages':
        options.pages = next;
        index += 1;
        break;
      case '--output':
        options.output = next;
        index += 1;
        break;
      case '--width':
        options.width = Number(next);
        index += 1;
        break;
      case '--height':
        options.height = Number(next);
        index += 1;
        break;
      case '--mode':
        options.mode = next;
        index += 1;
        break;
      default:
        break;
    }
  }

  if (options.mode !== 'vector') {
    throw new Error(`Unsupported mode: ${options.mode}. This renderer only supports vector mode.`);
  }

  return options;
}

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  switch (ext) {
    case '.html':
      return 'text/html; charset=utf-8';
    case '.css':
      return 'text/css; charset=utf-8';
    case '.js':
      return 'application/javascript; charset=utf-8';
    case '.json':
      return 'application/json; charset=utf-8';
    case '.svg':
      return 'image/svg+xml';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.webp':
      return 'image/webp';
    case '.gif':
      return 'image/gif';
    case '.woff':
      return 'font/woff';
    case '.woff2':
      return 'font/woff2';
    default:
      return 'application/octet-stream';
  }
}

function createStaticServer(rootDir) {
  const server = createServer(async (req, res) => {
    try {
      const requestUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
      const pathname = decodeURIComponent(requestUrl.pathname === '/' ? '/pages/' : requestUrl.pathname);

      if (pathname === '/pages/__combined__.html') {
        const content = await buildCombinedHtml(path.join(rootDir, 'pages'));
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(content);
        return;
      }

      const resolvedPath = path.resolve(rootDir, `.${pathname}`);

      if (!resolvedPath.startsWith(rootDir)) {
        res.writeHead(403).end('Forbidden');
        return;
      }

      let filePath = resolvedPath;
      if (path.extname(filePath) === '') {
        filePath = path.join(filePath, 'index.html');
      }

      const content = await readFile(filePath);
      res.writeHead(200, { 'Content-Type': getContentType(filePath) });
      res.end(content);
    } catch (error) {
      res.writeHead(error.code === 'ENOENT' ? 404 : 500).end('Not found');
    }
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        reject(new Error('Failed to start static server'));
        return;
      }

      resolve({
        server,
        baseUrl: `http://127.0.0.1:${address.port}`,
      });
    });
  });
}

function extractTagContent(html, tagName) {
  const match = html.match(new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)</${tagName}>`, 'i'));
  return match?.[1] ?? '';
}

function stripTitle(headContent) {
  return headContent.replace(/<title[^>]*>[\s\S]*?<\/title>/i, '').trim();
}

async function buildCombinedHtml(pagesDir) {
  const pageFiles = await getPageFiles(pagesDir);
  const pageDocuments = await Promise.all(
    pageFiles.map(async (fileName) => ({
      fileName,
      html: await readFile(path.join(pagesDir, fileName), 'utf8'),
    })),
  );

  const [firstPage] = pageDocuments;
  const headContent = stripTitle(extractTagContent(firstPage.html, 'head'));
  const slidePages = pageDocuments
    .map(({ fileName, html }) => {
      const bodyContent = extractTagContent(html, 'body').trim();
      return `<section class="pdf-slide-page" data-slide="${fileName}">${bodyContent}</section>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
${headContent}
<style>
  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
  }

  body.pdf-deck-mode {
    width: auto !important;
    height: auto !important;
  }

  .pdf-deck {
    width: 1280px;
    margin: 0 auto;
  }

  .pdf-slide-page {
    width: 1280px;
    height: 720px;
    overflow: hidden;
    break-after: page;
    page-break-after: always;
  }

  .pdf-slide-page:last-child {
    break-after: auto;
    page-break-after: auto;
  }
<\/style>
</head>
<body class="pdf-deck-mode">
  <main class="pdf-deck">
${slidePages}
  </main>
</body>
</html>`;
}

async function getPageFiles(pagesDir) {
  const entries = await readdir(pagesDir, { withFileTypes: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }));
}

async function preparePage(page, url, width, height) {
  await page.setViewport({
    width,
    height,
    deviceScaleFactor: 1,
  });

  await page.goto(url, {
    waitUntil: 'networkidle0',
    timeout: 120000,
  });

  await page.emulateMediaType('screen');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

async function renderVectorPdf(browser, url, width, height, outputPath) {
  const page = await browser.newPage();

  try {
    await preparePage(page, url, width, height);
    await page.addStyleTag({
      content: `:root { --slide-width: ${width}px; --slide-height: ${height}px; } ${PRINT_SAFE_CSS}`,
    });
    await page.emulateMediaType('print');

    await page.pdf({
      path: outputPath,
      width: `${width}px`,
      height: `${height}px`,
      printBackground: true,
      preferCSSPageSize: true,
      margin: {
        top: '0px',
        right: '0px',
        bottom: '0px',
        left: '0px',
      },
      pageRanges: '1',
    });
  } finally {
    await page.close();
  }
}

async function renderCombinedVectorPdf(browser, url, width, height, outputPath) {
  const page = await browser.newPage();

  try {
    await preparePage(page, url, width, height);
    await page.addStyleTag({
      content: `:root { --slide-width: ${width}px; --slide-height: ${height}px; } ${PRINT_SAFE_CSS}`,
    });
    await page.emulateMediaType('print');

    const pdfBytes = await page.pdf({
      width: `${width}px`,
      height: `${height}px`,
      printBackground: true,
      preferCSSPageSize: true,
      margin: {
        top: '0px',
        right: '0px',
        bottom: '0px',
        left: '0px',
      },
    });

    await writeFile(outputPath, pdfBytes);
  } finally {
    await page.close();
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const deckDir = path.resolve(options.deck);
  const pagesDir = path.resolve(deckDir, options.pages);
  const outputDir = path.join(deckDir, 'dist');
  const outputFile = path.resolve(options.output ?? path.join(outputDir, 'slides.pdf'));
  const pageFiles = await getPageFiles(pagesDir);

  if (pageFiles.length === 0) {
    throw new Error(`No HTML files found in ${pagesDir}`);
  }

  await mkdir(outputDir, { recursive: true });

  const { server, baseUrl } = await createStaticServer(deckDir);
  let browser;

  try {
    browser = await puppeteer.launch({ headless: true });

    for (const fileName of pageFiles) {
      process.stdout.write(`Queueing ${fileName} for combined render\n`);
    }

    await renderCombinedVectorPdf(
      browser,
      `${baseUrl}/${path.posix.join(path.basename(options.pages), '__combined__.html')}`,
      options.width,
      options.height,
      outputFile,
    );

    process.stdout.write(`Created ${outputFile}\n`);
  } finally {
    await browser?.close();
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
