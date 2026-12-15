---
name: obsidian-discovery
description: "Tra cứu Obsidian trước khi nghiên cứu hoặc ghi nhớ điều quan trọng. Dùng để chọn vault, tìm note, research, tri thức, task liên quan và xác định phần đã biết hoặc còn thiếu."
---

# Tra cứu Obsidian

1. Ưu tiên vault hoặc note người dùng chỉ định. Nếu làm việc với task, đọc vault cấu hình từ `obsidian-tasks env`. Với các nội dung khác, đọc danh sách vault từ `obsidian-tasks vaults --json` nếu có, hoặc từ cấu hình Obsidian của máy. Trên Linux, mặc định là `${XDG_CONFIG_HOME:-$HOME/.config}/obsidian/obsidian.json`. Chọn vault đang mở hoặc vault duy nhất khớp dự án. Khi nhiều vault phù hợp như nhau, hỏi trước khi ghi.
2. Tìm trong `Knowledge/`, `Research/` và `Notes/` hoặc các thư mục tương ứng theo quy ước của vault. Dùng tên chủ đề, từ đồng nghĩa, tên dự án và thuật ngữ tiếng Anh. Xem tiêu đề, `aliases`, `summary` và nội dung Markdown. Có thể dùng `rg -l -i -F --glob '*.md' -- "<từ khóa>" "<thư mục>"`. Khi cần tra task, dùng `obsidian-tasks search "<từ khóa>"` theo skill [obsidian-tasks](../obsidian-tasks/SKILL.md).
3. Đọc các note khớp nhất cùng topic, nguồn hoặc wikilink liên quan. Đối chiếu phạm vi, ngày cập nhật và nguồn. Khi dùng một kết quả, dẫn đường dẫn note và nêu rõ khoảng trống còn lại nếu có.
4. Nếu vault đã có đủ thông tin, dùng lại hoặc cập nhật đúng note. Nếu cần thêm bằng chứng, dùng [obsidian-research](../obsidian-research/SKILL.md) để kiểm chứng và lưu kết quả. Dùng [obsidian-knowledge](../obsidian-knowledge/SKILL.md) cho điều cần nhớ qua nhiều phiên và [obsidian-note](../obsidian-note/SKILL.md) cho ghi chú thông thường.
