---
name: obsidian-deep-research
description: "Nghiên cứu sâu một chủ đề (web, paper, repo, tài liệu người dùng đưa) rồi lưu kết quả vào khu vực Research của vault Obsidian theo đúng quy ước: topic note (MOC), source note cho từng nguồn có ghi mức độ đã đọc, concept note dùng lại được, report phân tích hoặc so sánh; cuối cùng kiểm tra bằng script. Dùng khi người dùng nói 'research/nghiên cứu ... và lưu vào obsidian', 'tìm hiểu X rồi ghi vào vault', 'bổ sung nghiên cứu cho topic Y', 'so sánh A với B rồi lưu lại', hoặc đưa tài liệu, link để phân tích và lưu trữ lâu dài. Không dùng cho câu hỏi nhanh chỉ cần trả lời trong chat, cho task hoặc todo (dùng obsidian-tasks), hay khi người dùng muốn file Word, PDF, slide."
argument-hint: "<chủ đề hoặc câu hỏi nghiên cứu> [đường dẫn file / URL tham khảo] [--depth quick|standard|deep]"
allowed-tools: Read, Write, Edit, Glob, Grep, WebSearch, Agent, Bash(python3 -I ~/.claude/skills/obsidian-deep-research/scripts/validate_research.py:*)
---

# obsidian-deep-research: nghiên cứu sâu và lưu vào Obsidian

Đầu vào: `$ARGUMENTS`

Mục tiêu: một nghiên cứu **đúng sự thật, có nguồn rõ ràng, tra cứu được lâu dài**. Kết quả là các note trong `<vault>/Research/`, không phải một bài trả lời dài trong chat.

## 0. Chuẩn bị (bắt buộc)

1. **Tìm vault:** đọc `~/.config/obsidian/obsidian.json` và lấy vault có `"open": true`. Hiện tại là `/home/hoang.nguyen17/Documents/obsidian/Obsidian`.
2. **Đọc quy ước:** `Read <vault>/Research/Quy ước Research.md`. Đây là **nguồn chuẩn duy nhất** về cấu trúc, properties, đặt tên. Nếu quy ước trong file khác với skill này thì **theo file**.
3. **Kiểm tra cái đã có**, để cập nhật thay vì tạo trùng:
   - `Glob <vault>/Research/**/*.md` và đối chiếu tên với chủ đề.
   - `Grep` từ khóa và alias trong `Research/` (cả property `aliases`, `summary`).
   - Có topic phù hợp: thêm vào topic đó. Có concept, source trùng: cập nhật note cũ.
4. **Đọc trọn mọi tài liệu người dùng đưa** trước khi tìm kiếm. Tài liệu đó định hướng câu hỏi nghiên cứu.

## 1. Xác định phạm vi

- Viết 3–5 **câu hỏi nghiên cứu** cụ thể. Chúng sẽ thành mục *Câu hỏi nghiên cứu* của topic.
- Chọn độ sâu (mặc định `standard`):

| Depth | Nguồn đọc thực chất | Note tạo ra |
|---|---|---|
| `quick` | 3–5 | topic + source notes |
| `standard` | 6–12 | topic + sources + 2–5 concepts + 1 report nếu có phân tích hay so sánh |
| `deep` | 12+ | như trên + nhiều report (case study, so sánh, đề xuất áp dụng) |

- Chỉ hỏi người dùng khi chủ đề thực sự mơ hồ, ví dụ một thuật ngữ có nhiều nghĩa khác nhau hẳn. Còn lại thì tự quyết và nói rõ giả định trong topic note.

## 2. Thu thập nguồn

1. **Tìm rộng, chạy song song:** gửi nhiều `WebSearch` trong **cùng một lượt** (mode `standard`; dùng `extended` cho chủ đề mới, ngách, hoặc khi kết quả standard nghèo nàn). Tìm: nguồn gốc thuật ngữ, paper hoặc tài liệu chính thức, repo, case study thực tế, phê bình hoặc giới hạn, tình hình mới nhất.
2. **Đọc sâu nguồn chính** bằng agent `web-fetch`. Chạy nhiều agent song song, mỗi agent 1–2 URL, với brief cụ thể:
   > Read <URL>. Give a faithful technical summary (~N words) covering: <các câu hỏi cụ thể>. Quote exact numbers. State plainly anything you could not find or could not fetch; do not fill gaps from memory. Say whether you read the full text or only part of it.
3. **Ghi mức độ đã đọc của từng nguồn** để điền property `read`:
   - `full`: agent đọc được toàn văn.
   - `partial`: chỉ một phần, hoặc một phần là tóm tắt tự động.
   - `via-search`: chỉ biết qua kết quả tìm kiếm hoặc tóm tắt thứ cấp (trang bị 403, render phía client…).
   - Không thử lại URL đã bị chặn. Tìm bản khác (arXiv, PDF của tác giả, repo).
4. **Đối chiếu số liệu:** hai nguồn cho số khác nhau thì ghi cả hai cùng nguồn của từng con số. Không chọn bừa một bên.
5. Repo GitHub công khai: đọc README qua `web-fetch`, hoặc dùng `gh` nếu có.

## 3. Viết note

Thứ tự viết: **Sources → Concepts → Reports → Topic**. Viết topic cuối cùng để tóm tắt đúng những gì đã có.

Lấy template từ `<vault>/Templates/Research - {Topic|Report|Concept|Source}.md`. Khi dùng Write, **tự thay** các placeholder: `{{title}}` thành tên note, `{{date:YYYY-MM-DD}}T{{time:HH:mm:ss}}` thành thời điểm hiện tại, ví dụ `2026-12-14T16:30:00`.

| Loại | Thư mục | Tên file | Lưu ý |
|---|---|---|---|
| source | `Research/Sources/` | `Tác giả YYYY - Tiêu đề ngắn` (không rõ năm thì bỏ năm; tài liệu nội bộ: `Nội bộ YYYY - …`) | Mỗi nguồn **dùng thực chất** một note. Tách *Tóm tắt* (điều nguồn nói) khỏi *Nhận xét của mình*. Nguồn chưa đọc trực tiếp: thêm callout `> [!warning] Chưa đọc trực tiếp` |
| concept | `Research/Concepts/` | Tên khái niệm chuẩn (thường tiếng Anh) + `aliases` | Nguyên tử: một khái niệm, dùng lại được cho chủ đề khác. Có rồi thì chỉ bổ sung *Xuất hiện trong* và `topics` |
| report | `Research/Reports/` | `<prefix của topic> - <Nội dung>`, ví dụ `VGD - Cedar case study`. Thuộc nhiều topic thì dùng prefix của topic **đầu tiên** trong `topics` | Điền `question`, `sources`. Có mục *Ghi chú độ tin cậy nguồn* |
| topic | `Research/Topics/` | Tên chủ đề, Title Case. Đặt `prefix` ngắn, duy nhất (ví dụ `VGD`) | MOC: tóm tắt, câu hỏi, tổng quan, kết luận, embed `![[Research.base#Trong topic này]]`, danh sách source notes, *Nguồn khác* cho nguồn chỉ nhắc qua |

Quy tắc nội dung:
- **Tiếng Việt**, giữ thuật ngữ kỹ thuật tiếng Anh. Câu ngắn, bảng cho so sánh, mermaid cho quy trình hoặc kiến trúc.
- Mọi note mở đầu bằng breadcrumb `↑ [[Research]] · [[<Topic>]]`. Dòng này cũng là cách view *Trong topic này* tìm thấy note.
- Mọi số liệu và khẳng định quan trọng phải **truy được về một source note**. Không bịa tác giả, ngày, con số. Không rõ thì để trống property và nói "chưa xác minh".
- Phân biệt rõ ba thứ: điều nguồn nói, suy luận của mình, đề xuất.
- File người dùng đưa (local): copy nguyên văn vào `Sources/` dạng `internal-doc`, thêm frontmatter. File nhị phân (PDF, ảnh) để trong `Research/Attachments/` và tạo source note trỏ tới.
- Nghiên cứu liên quan tới dự án hoặc tài liệu của người dùng: viết thêm report **áp dụng** (so sánh, đề xuất, kế hoạch thử), vì đây thường là phần giá trị nhất.
- Không sửa gì ngoài `Research/` và `Templates/`. Không động vào `Tasks/` (do otask quản lý). Không commit: vault có obsidian-git tự backup.

## 4. Kiểm tra (bắt buộc)

```bash
python3 -I ~/.claude/skills/obsidian-deep-research/scripts/validate_research.py
```

Script kiểm tra: frontmatter đúng schema, note nằm đúng thư mục theo `type`, `topics` trỏ tới topic có thật, `prefix` không trùng, tên report có đúng tiền tố, breadcrumb, wikilink và heading anchor không gãy. Sửa đến khi **0 error**. Warning `read=via-search/partial` là bình thường, nhưng phải nhắc người dùng.

Khi đổi tên hoặc chuyển note: cập nhật mọi wikilink tới note đó (`Grep "[[Tên cũ"` trong vault), rồi chạy lại script.

## 5. Báo cáo cho người dùng

Ngắn gọn, tiếng Việt:
- Danh sách note **tạo mới** và **cập nhật**, theo loại.
- 3–5 phát hiện chính.
- Nguồn **chưa đọc trực tiếp** được và những gì chưa xác minh.
- Câu hỏi mở hoặc hướng nghiên cứu tiếp, nếu có.

Nội dung nghiên cứu nằm trong note. Đừng dán lại toàn bộ vào chat.
