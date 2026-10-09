---
name: pdf-presentation
description: Tạo, chỉnh sửa hoặc xuất deck HTML slide thành một file PDF trình chiếu. Hãy dùng skill này khi người dùng nhắc tới presentation, slide deck, HTML slides, pages/page-01.html, kích thước 1280x720, Puppeteer/Chromium PDF export, print-safe CSS, logo trong slide, hoặc muốn sửa lỗi layout drift, over height, block không đồng bộ, link không click được trong PDF. Skill này đặc biệt phù hợp khi cần biến kịch bản Markdown thành deck HTML/PDF có visual language nhất quán và có bước kiểm tra chất lượng trước khi giao.
compatibility:
  tools: bash, read, glob, grep, apply_patch
  dependencies: node, npm
---

# PDF Presentation

Skill này dùng để tạo hoặc chỉnh deck HTML slide và xuất thành một file PDF trình chiếu. Ưu tiên cách làm có thể lặp lại: mỗi slide là một file HTML, có theme chung, render vector bằng Chromium/Puppeteer, rồi kiểm tra lỗi layout trước khi bàn giao.

## Nguyên Tắc HTML Tối Ưu Cho PDF

- Ưu tiên HTML tĩnh, phẳng và dễ đo: một `.slide-container` rõ ràng cho mỗi slide, không lồng quá nhiều wrapper chỉ để trang trí.
- Ưu tiên màu phẳng thay vì `radial-gradient` hoặc `linear-gradient` lặp lại trên nhiều slide. Gradient dễ tạo nhiều vector pattern và làm PDF scroll lag dù file nhẹ.
- Hạn chế pseudo-element trang trí nếu không thật sự cần. Nếu phải dùng, giữ ít lớp và không để chúng đè lên content chính.
- Tránh webfont từ Google Fonts hoặc CDN trong deck export PDF. Font remote làm render chậm hơn, kém ổn định hơn và dễ sinh khác biệt giữa máy chạy render với máy mở PDF.
- Ưu tiên local font stack hệ điều hành cho deck mặc định. Nếu cần font thương hiệu, copy file font vào `pages/assets/fonts/` và khai báo bằng `@font-face` local.
- Tránh hiệu ứng đòi hỏi PDF viewer phải tái dựng nhiều object: gradient nền lớn, filter, backdrop-filter, mix-blend-mode, mask, clip-path phức tạp.
- Với HTML nhiều slide, giữ chung một `theme.css` hoặc một khối style ổn định để renderer gom tài nguyên tốt hơn.

## Mục Tiêu

- Tạo deck từ kịch bản, tài liệu Markdown, outline, hoặc HTML slide có sẵn.
- Giữ kích thước slide cố định, thường là `1280x720`.
- Dùng visual language nhất quán: màu, font, logo, card, spacing, heading, footer.
- Xuất một file PDF duy nhất trong `dist/`.
- Sửa các lỗi PDF phổ biến: over height, block lệch kích thước, background/shape che nội dung, link không click được, logo thiếu hoặc sai asset, text có quote/backtick không phù hợp khi trình bày.

## Cấu Trúc Deck Khuyến Nghị

```text
my-deck/
├── pages/
│   ├── assets/
│   │   └── logo.svg hoặc logo.png
│   ├── page-01.html
│   ├── page-02.html
│   └── theme.css
├── scripts/
│   └── render-slides-to-pdf.mjs
├── dist/
└── package.json
```

Quy ước này giúp render ổn định, dễ review từng slide, và giữ thứ tự trang nhất quán khi renderer gom toàn bộ `page-*.html` thành một PDF. Dùng tên `page-01.html`, `page-02.html` để sort đúng.

## Tài Nguyên Đi Kèm

- `scripts/init-slide-deck.mjs`: scaffold deck mới với template, renderer, package.json và logo mặc định.
- `scripts/render-html-slides-to-pdf.mjs`: render toàn bộ `page-*.html` thành một file PDF.
- `assets/slide-template.html`: template slide có vùng logo, layout sáng, card, footer bar và kích thước cố định.
- `assets/logo-placeholder.svg`: logo placeholder để deck mới luôn có cấu trúc logo; thay bằng logo thật khi có.
- `references/notes.md`: checklist sửa lỗi PDF export, overflow và layout drift.

## Workflow Tạo Deck Mới

1. Đọc input của người dùng: kịch bản, outline, file Markdown, deck cũ hoặc yêu cầu sửa layout.
2. Nếu project đã có deck mẫu hoặc visual language, học từ deck đó trước khi tạo mới. Không áp style lạ nếu người dùng đã có chuẩn thiết kế.
3. Nếu cần scaffold deck mới, chạy:

```bash
node ".agents/skills/pdf-presentation/scripts/init-slide-deck.mjs" --target "decks/my-deck" --title "My Presentation" --section "Overview"
```

Nếu có logo thật:

```bash
node ".agents/skills/pdf-presentation/scripts/init-slide-deck.mjs" --target "decks/my-deck" --title "My Presentation" --section "Overview" --logo "path/to/logo.png"
```

4. Cài dependencies trong deck:

```bash
npm install
```

5. Render PDF:

```bash
npm run pdf
```

## Workflow Khi Làm Từ Kịch Bản Markdown

1. Đọc toàn bộ kịch bản trước khi viết slide.
2. Tách nội dung theo mục tiêu từng slide, không bê nguyên văn nếu quá dài.
3. Với mỗi slide, xác định một thông điệp chính và tối đa vài điểm hỗ trợ.
4. Chọn layout theo nội dung:
   - agenda: grid 2x2 hoặc list theo section.
   - overview: table compact + insight cards.
   - process/workflow: các block cùng chiều cao, cùng độ rộng.
   - pain point: chia nhóm, tránh liệt kê quá nhiều trong một block.
   - result/metric: metric cards + callout ngắn.
   - reference: link thật bằng thẻ `<a href="...">...</a>` để PDF click được.
5. Sau khi dựng, rà lại ngôn ngữ trình bày: bỏ từ thừa, tránh nhắc tới “deck”, “slide” trong nội dung trừ khi chính người dùng muốn nói về tài liệu trình chiếu.

## Nguyên Tắc Thiết Kế Phổ Quát

- Ưu tiên nền sáng nếu deck mẫu của project dùng nền sáng; không trộn dark/light nếu người dùng yêu cầu đồng bộ.
- Logo phải dùng đúng asset chính thức khi có. Không thay logo bằng chữ giả nếu đã có file logo.
- Đặt logo bằng CSS hoặc HTML ở vị trí cố định để mọi slide nhất quán.
- Không đưa reference hoặc metadata quá dày vào cover slide. Cover nên chỉ có title, subtitle và bối cảnh rất ngắn.
- Agenda là mục lục nội dung, không phải danh sách câu hỏi nội bộ hoặc mục tiêu thiết kế.
- Tag/chip phải là điểm nhấn nội dung hoặc workflow, không phải tên tool nếu tool không phải thông điệp chính.
- Nếu nội dung trong backtick, quote, hoặc nháy chỉ để nhấn mạnh thuật ngữ, bỏ dấu đó và dùng `<strong>thuật ngữ</strong>`.
- Link trong slide reference phải là thẻ `<a>` với URL thật để giữ khả năng click trong PDF.
- Template mặc định nên dùng system/local font stack. Chỉ thêm `@font-face` local khi có font chính thức và đã copy vào `pages/assets/fonts/`.

## Kinh Nghiệm Layout Từ Các Lỗi Thường Gặp

### Over height

Over height thường đến từ card có `min-height` quá lớn, list quá dài, hoặc content wrapper vừa có padding lớn vừa có footer cố định. Cách xử lý:

1. Giảm nội dung trước, không chỉ giảm font.
2. Dùng class layout riêng cho slide nhiều nội dung, ví dụ `tight-slide`, `compact-table`, `tight-card`.
3. Với stack dọc 3 block, dùng `grid-template-rows: repeat(3, minmax(0, 1fr))` thay vì để mỗi block tự lấy `min-height`.
4. Chừa vùng cho bottom bar/footer; đừng để content chiếm hết 720px.

### Block không đồng bộ kích thước

Khi các workflow block lệch chiều cao hoặc độ rộng, người xem sẽ hiểu nhầm trọng số. Cách xử lý:

1. Dùng grid cố định, ví dụ `repeat(5, minmax(0, 1fr))`.
2. Khóa chiều cao block trong cùng một hàng, ví dụ `height: 168px`.
3. Rút text trong từng block về độ dài tương đương.
4. Tránh chèn arrow thành column riêng nếu làm block bị hẹp; dùng block liền mạch hoặc arrow trong chính card nếu cần.

### Background shape che nội dung

Shape trang trí nên có `pointer-events: none`, z-index thấp và không dùng để kiểm tra overflow nội dung. Khi đo overflow, bỏ qua shape cố ý nằm ngoài khung.

### Logo

Luôn ưu tiên asset logo thật. Cách phổ biến:

```css
.slide-container::before {
  content: "";
  position: absolute;
  top: 26px;
  right: 48px;
  z-index: 20;
  width: 170px;
  height: 64px;
  background: transparent url("./assets/logo.png") center / contain no-repeat;
}
```

Nếu chưa có logo thật, dùng `assets/logo-placeholder.svg` tạm thời và ghi rõ cần thay trước khi bàn giao bản cuối.

### Font Local

Ưu tiên thứ tự sau:

1. System/local font stack như `"SF Pro Text", "Segoe UI", "Helvetica Neue", Arial, sans-serif`.
2. Nếu cần font thương hiệu, đặt file `.woff2` trong `pages/assets/fonts/` và khai báo `@font-face` local.
3. Chỉ dùng webfont remote nếu người dùng yêu cầu rõ ràng và chấp nhận tradeoff về độ ổn định khi export/mở PDF.

Ví dụ local font:

```css
@font-face {
  font-family: "Brand Sans";
  src: url("./assets/fonts/BrandSans-Regular.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

body {
  font-family: "Brand Sans", "SF Pro Text", "Segoe UI", Arial, sans-serif;
}
```

## Render Policy

Chỉ sử dụng vector mode. Vector PDF giữ text selectable, zoom sắc nét, giữ link click được tốt hơn và phù hợp với deck dùng để trình bày hoặc lưu trữ nội bộ.

```bash
npm run pdf
```

### Khi vector mode lệch layout

1. Đọc `references/notes.md`.
2. Kiểm tra CSS print-unsafe: sticky, hover transform, transition, animation, filter, backdrop-filter, shadow quá nặng.
3. Sửa print-safe CSS trong renderer trước nếu lỗi chỉ xuất hiện khi PDF.
4. Sửa HTML/CSS slide khi lỗi nằm ở layout thật.
5. Tiếp tục đơn giản hóa layout, giảm hiệu ứng hoặc sửa CSS cho đến khi vector mode render đúng.

## Quality Gate Trước Khi Bàn Giao

Chạy ít nhất các kiểm tra sau:

1. Render PDF thành công và có đúng số trang.
2. Mở hoặc kiểm tra metadata PDF để xác nhận page count.
3. Grep các cụm từ người dùng yêu cầu thay thế để chắc không còn sót.
4. Kiểm tra HTML có thẻ `<a href="...">` cho các reference link cần click.
5. Kiểm tra logo dùng asset thật nếu người dùng cung cấp logo.
6. Kiểm tra các slide có nhiều nội dung bằng DOM hoặc trực quan: card không tràn, footer không che chữ, các block workflow đồng bộ kích thước.
7. Nếu sửa CSS, kiểm tra cú pháp cẩn thận; một dấu `}` thiếu có thể làm “mất hết style”.

## Khi Sửa Feedback Của Người Dùng

- Xử lý từng gạch đầu dòng như checklist, không chỉ sửa chỗ dễ thấy.
- Khi người dùng nói “đồng bộ kích thước”, chỉnh layout rule để đồng bộ thật, không chỉ rút text.
- Khi người dùng nói “nội dung tự bịa”, đọc tài liệu nguồn và viết lại theo nguồn đó.
- Khi người dùng yêu cầu wording cụ thể, grep toàn bộ deck để thay mọi chỗ liên quan.
- Sau mỗi nhóm sửa, render lại PDF và báo rõ file đã cập nhật.

## Output Requirements

- Tạo hoặc cập nhật một deck HTML có cấu trúc rõ ràng.
- Xuất một file PDF duy nhất trong `dist/`.
- Giữ thứ tự slide theo filename.
- Không làm mất asset gốc, logo hoặc nội dung người dùng chưa yêu cầu xóa.
- Báo cáo cuối phải nêu file đã sửa, lệnh validation đã chạy, và output PDF.

## Ví Dụ Prompt Nên Kích Hoạt Skill

- “Tạo presentation PDF từ `presentation/scripts.md`.”
- “Làm lại giao diện deck theo style của `decks/point`, có logo công ty.”
- “Fix các slide HTML bị over height khi export Puppeteer PDF.”
- “Các link reference trong PDF phải click được.”
- “Tạo template slide HTML 1280x720 có logo và render thành một PDF.”
