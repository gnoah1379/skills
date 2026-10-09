# MarkItDown Reference

## Official Sources
- Repository: https://github.com/microsoft/markitdown
- PyPI: https://pypi.org/project/markitdown/

## Baseline
- Require Python 3.10 or newer.
- Prefer a virtual environment to avoid dependency conflicts.
- Install every optional dependency only when broad format support is required:
  ```bash
  pip install 'markitdown[all]'
  ```
- Install selected extras for narrower environments:
  ```bash
  pip install 'markitdown[pdf,docx,pptx,xlsx]'
  ```

## Optional Extras
Use the relevant extra when conversion fails because format-specific dependencies are absent:
- `all`
- `pptx`
- `docx`
- `xlsx`
- `xls`
- `pdf`
- `outlook`
- `az-doc-intel`
- `az-content-understanding`
- `audio-transcription`
- `youtube-transcription`

## Supported Content Categories
The official README lists PDF, PowerPoint, Word, Excel, images, audio, HTML, text-based formats such as CSV/JSON/XML, ZIP archives, YouTube URLs, EPUB, and additional formats.

## Python API
For application integration:
```python
from markitdown import MarkItDown

md = MarkItDown(enable_plugins=False)
result = md.convert_local("report.pdf")
print(result.text_content)
```

Prefer `convert_local()` for local-file-only applications. Use `convert_stream()` for maximum control. Use permissive `convert()` only when its support for local files, remote URIs, and streams is required.

## Plugins And OCR
- List plugins with `markitdown --list-plugins`.
- Plugins are disabled by default.
- Enable installed plugins with `markitdown --use-plugins INPUT`.
- The official `markitdown-ocr` plugin can add OCR for embedded images in PDF, DOCX, PPTX, and XLSX files. It requires an LLM client and can send document-derived content to that service.

## Cloud Options
Use Azure integrations only after the user explicitly accepts remote processing and any billable API usage:
- Azure Document Intelligence for cloud layout extraction.
- Azure Content Understanding for higher-quality multimodal extraction and optional structured fields.

## Security
MarkItDown can access resources available to its process. Validate user-controlled paths and URIs. For server-side use, restrict paths, URI schemes, network destinations, and access to private or metadata-service addresses.
