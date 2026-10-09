---
name: markitdown-convert
description: Convert documents and supported content into Markdown with Microsoft's MarkItDown CLI. Use when converting PDF, Word, PowerPoint, Excel, image, audio, HTML, CSV, JSON, XML, ZIP, EPUB, Outlook, or YouTube content to Markdown; when normalizing files for LLM analysis or indexing; or when batch-converting files and folders while preserving source-relative paths.
---

# MarkItDown Convert

## Objective
- Convert supported input content to Markdown with the `markitdown` CLI.
- Prefer local conversion and predictable output paths.
- Use batch automation when the request includes multiple files or directories.

## Workflow
1. Inspect the requested inputs and desired output location.
2. Check availability with `command -v markitdown`.
3. If unavailable, ask before installing dependencies. Prefer a virtual environment and install only the needed extras:
   ```bash
   python -m venv .venv
   source .venv/bin/activate
   pip install 'markitdown[pdf,docx,pptx,xlsx]'
   ```
4. Use the narrowest command that satisfies the request.
5. Inspect generated Markdown for non-empty content, recognizable structure, and conversion errors.
6. Report output paths and any skipped or failed files.

## Convert One File
Use the CLI directly:
```bash
markitdown path/to/report.pdf -o path/to/report.md
```

Use stdout when the user wants a preview:
```bash
markitdown path/to/report.pdf
```

## Convert Multiple Files Or Directories
Use the bundled wrapper:
```bash
python skills/markitdown-convert/scripts/convert_to_markdown.py INPUT [INPUT ...] --output-dir OUTPUT_DIR
```

Examples:
```bash
python skills/markitdown-convert/scripts/convert_to_markdown.py docs/report.pdf docs/slides.pptx --output-dir markdown
python skills/markitdown-convert/scripts/convert_to_markdown.py docs --output-dir markdown --recursive
python skills/markitdown-convert/scripts/convert_to_markdown.py docs --output-dir markdown --recursive --overwrite
```

The wrapper preserves source-relative subdirectories for directory inputs, rejects output collisions, and does not overwrite existing Markdown unless `--overwrite` is set.

## Optional Features
- Read [references/markitdown.md](references/markitdown.md) when selecting extras, plugins, OCR, cloud conversion, or Python API usage.
- Use `markitdown --list-plugins` to inspect installed plugins.
- Enable third-party plugins only when needed:
  ```bash
  markitdown --use-plugins path/to/report.pdf -o path/to/report.md
  ```

## Operating Rules
- Treat inputs as untrusted unless verified. MarkItDown performs I/O with the privileges of the current process.
- Prefer local files and explicit output paths.
- Do not silently install packages, enable paid Azure services, or send document content to remote services.
- Do not claim high-fidelity visual reproduction. MarkItDown targets structure-preserving Markdown for LLM and text-analysis workflows.
- For PDFs or embedded images that require OCR, explain the limitation before selecting an OCR or cloud option.
