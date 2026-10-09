# Ghi Chú PDF Presentation

## Mặc Định Khuyến Nghị

- Mỗi slide là một file HTML riêng.
- Khung cố định: `1280x720` trừ khi người dùng yêu cầu kích thước khác.
- Dùng tên file zero-padded như `page-01.html`, `page-02.html`.
- Chỉ render bằng vector mode.
- Đặt logo trong `pages/assets/` và dùng cùng vị trí trên mọi slide.
- Ưu tiên system/local fonts; tránh Google Fonts mặc định cho deck export PDF.
- Ưu tiên nền phẳng và accent phẳng; chỉ dùng gradient khi thực sự cần.

## Lỗi Hay Gặp Khi Export PDF Bằng Chromium

Các lỗi này thường nhìn ổn trong browser nhưng lệch khi dùng `page.pdf()`:

- `position: sticky`.
- `:hover` thêm `transform`.
- `transition` và `animation`.
- `box-shadow` quá nặng.
- `filter` và `backdrop-filter`.
- `radial-gradient` hoặc `linear-gradient` lặp lại trên nhiều slide.
- `overflow` phức tạp kết hợp với flex/grid.
- Card có `min-height` lớn hơn vùng content thực tế.
- Background shape nằm ngoài khung làm nhiễu phép đo overflow.
- Link reference chỉ là text, không phải thẻ `<a href="...">`.

## Thứ Tự Sửa Lỗi

1. Xác định slide và selector cụ thể bị lỗi.
2. Kiểm tra lỗi do CSS print-unsafe hay do layout thật.
3. Nếu chỉ lỗi khi export, ưu tiên print-only CSS trong renderer.
4. Nếu lỗi tồn tại trong slide HTML, sửa layout slide.
5. Với over height, giảm nội dung và khoảng trống trước khi giảm font.
6. Với workflow block lệch kích thước, dùng grid cố định và khóa chiều cao card.
7. Nếu vẫn lệch do Chromium print, tiếp tục đơn giản hóa layout hoặc sửa CSS cho đến khi vector PDF ổn định.

## Kiểm Tra Overflow Thực Tế

Khi đo bằng DOM, background shape cố ý nằm ngoài slide có thể làm `scrollWidth` hoặc `scrollHeight` lớn hơn 1280x720. Đừng kết luận over height chỉ từ shape. Hãy kiểm tra vùng content chính, footer và các card có chữ bị cắt hay không.

## Logo

- Nếu người dùng có logo thật, dùng logo thật thay vì wordmark tự chế.
- Logo nên là asset trong `pages/assets/` để renderer static server phục vụ ổn định.
- Dùng `background-size: contain` hoặc `<img>` có `object-fit: contain` để không méo logo.
- Nếu dùng placeholder, nói rõ đó là tạm thời và cần thay trước bản cuối.

## Vector Mode

Ưu điểm:

- Text selectable.
- Zoom sắc nét.
- File thường nhỏ và phù hợp để lưu trữ, chia sẻ.

Nhược điểm:

- Nhạy hơn với print CSS và layout phức tạp.

Nếu layout phức tạp làm vector PDF lệch, giảm độ phức tạp của layout, hiệu ứng và CSS. Điều này giữ text selectable, link click được và file PDF có chất lượng trình chiếu tốt hơn.
