---
name: obsidian-tasks
description: "Quản lý task kiểu Jira cho AI agent và người trên vault Obsidian qua CLI `otask`: project, label, trạng thái, ưu tiên, phụ thuộc, epic, claim/khoá task, handoff giữa các phiên/agent, log tiến độ, kanban, Bases, thống kê. Dùng khi người dùng hoặc agent muốn tạo/xem/cập nhật task, backlog, todo, nhận việc tiếp theo, bàn giao (handoff) việc cho phiên hoặc agent khác, ghi lại tiến độ, đầu phiên muốn biết đang có việc gì, hỏi về project/label/thống kê task, hoặc muốn cài đặt/setup hệ thống task này trên máy mới. Mọi thao tác đi qua script; không sửa file markdown của task bằng tay."
argument-hint: "[setup | brief | add \"title\" -p KEY | start ID | handoff ID --to AGENT ... | <câu hỏi về task>]"
allowed-tools: Bash(otask:*), Bash(otask.cmd:*), Bash(~/.claude/skills/obsidian-tasks/scripts/otask:*), Bash(uv run --script ~/.claude/skills/obsidian-tasks/scripts/*), Bash(uv run ~/.claude/skills/obsidian-tasks/scripts/*), Bash(uv --version), Read
---

# obsidian-tasks: lớp “Jira cho agent” trên Obsidian

Đầu vào: `$ARGUMENTS`

Mọi đọc/ghi task đi qua CLI **`otask`**. Nếu `otask` chưa có trong PATH thì gọi `uv run --script ~/.claude/skills/obsidian-tasks/scripts/otask …`. Dependency (Python, PyYAML) do **uv** quản lý: được khai báo ngay trong script theo PEP 723 và ghim phiên bản bằng `scripts/otask.lock`; không cần pip. Nếu lệnh báo `no vault configured`, `task vault not initialised` hoặc không tìm thấy `otask`, hãy làm mục **Cài đặt trên máy mới** ở cuối trang trước. Script lo việc cấp ID, khoá file khi nhiều agent chạy song song, ghi log, và **tự dựng lại toàn bộ trang index, kanban, Base, thống kê sau mỗi thay đổi**.

Quy tắc cứng:
- **Không** dùng Edit/Write lên file trong thư mục task của vault. Muốn đổi gì thì có lệnh `otask` cho việc đó (`update`, `log`, `note`, `check`…). Dùng `Read` để đọc chi tiết thì được (`otask path ID` in ra đường dẫn).
- Luôn hành động dưới danh tính của mình: `--as <agent>` hoặc biến `OTASK_AGENT`. Claude mặc định là `claude` (theo config). Nếu chạy nhiều phiên Claude song song, đặt tên riêng, ví dụ `--as claude-api`.
- Cần dữ liệu cho máy đọc thì thêm `--json` vào lệnh.
- Không tự bịa project key hay label. Xem trước bằng `otask project list` và `otask label list`. Label lạ sẽ bị từ chối, trừ khi người dùng đồng ý thì mới thêm `--create-labels`.

## Vòng đời một phiên làm việc

1. **Đầu phiên:** `otask brief [-p KEY]` liệt kê handoff gửi cho bạn, việc bạn đang làm dở, việc tiếp theo, việc chờ review hoặc bị chặn, và việc agent khác đang làm (để tránh giẫm chân).
2. **Nhận việc:** `otask next --claim [-p KEY]` tự chọn theo thứ tự: handoff gửi cho bạn, rồi việc đang dở của bạn, rồi todo ưu tiên cao nhất đã hết phụ thuộc. Muốn chọn đích danh thì dùng `otask start ID`. Lệnh in ra handoff mới nhất; đọc kỹ trước khi làm.
3. **Trong lúc làm:** sau mỗi mốc có ý nghĩa, ghi `otask log ID "đã làm gì"`. Phát hiện việc phát sinh thì tạo task mới bằng `otask add` (dùng `--parent` hoặc `--dep` khi có liên quan), đừng ôm hết vào một task. Tick tiêu chí nghiệm thu bằng `otask check ID 2`.
4. **Kết thúc:**
   - Xong: `otask done ID -m "kết quả, cách kiểm chứng"`; nếu đã đạt hết tiêu chí thì thêm `--check-all`. Cần người duyệt thì dùng `otask move ID --to review -m "..."`.
   - Chưa xong, hoặc hết phiên/context: **bắt buộc handoff**. Ví dụ:
     ```bash
     otask handoff ID --to codex \
       --summary "Trạng thái hiện tại, đã làm được gì" \
       --next "bước tiếp 1" --next "bước tiếp 2" \
       --blocker "câu hỏi còn mở" --files src/a.py,docs/b.md \
       --context @/path/notes.md        # tuỳ chọn: markdown dài, '-' để đọc stdin
     ```
     Bỏ `--to` thì handoff cho bất kỳ agent nào (`any`). Handoff sẽ nhả claim, gán lại người nhận và chuyển `in-progress` về `todo`.
   - Bị chặn: `otask move ID --to blocked -m "lý do"`.

## Lệnh

| Việc | Lệnh |
| --- | --- |
| Tạo project | `otask project add WEB "Website" -d "mô tả" --repo ~/projects/web` |
| Gắn repo hiện tại với project | `otask project link WEB` (ghi `.otask-project`; lệnh chạy trong repo đó sẽ mặc định `-p WEB`) |
| Xem project | `otask project list` · `otask project show [KEY]` · `otask project set KEY --status paused` |
| Label | `otask label add area/backend -d "..."` · `label list` · `label rename old new` · `label rm x` |
| Tạo task | `otask add "Tiêu đề" -p KEY -t feature -P P1 -l backend,ai -a me --due +3d --ac "tiêu chí" --ac "..." -d @desc.md --parent KEY-1 --dep KEY-2` |
| Danh sách | `otask ls [-p KEY] [-s todo,review] [-l label] [-a me\|none\|tên] [-P P0] [-t bug] [--all] [--sort updated] [-n 20]` |
| Chi tiết | `otask show ID [ID…]` |
| Sửa | `otask update ID --title … -P … -s … -a … --due … --parent … --add-label … --rm-label … --add-dep … --rm-dep … -d @file --add-ac "…"` |
| Đổi trạng thái | `otask move ID [ID…] --to review -m "ghi chú"` |
| Nhận / nhả | `otask claim ID` · `otask start ID` · `otask release ID [--unassign] [-s todo]` |
| Ghi chép | `otask log ID "một dòng"` · `otask note ID @file.md` (markdown dài vào mục Notes) |
| Tiêu chí | `otask check ID` (liệt kê) · `otask check ID 1,3` · `--all` · `--uncheck` |
| Đóng | `otask done ID -m "…" [--check-all]` · `otask cancel ID -m "lý do"` |
| Tìm | `otask search "từ khoá" [-p KEY]` |
| Thống kê | `otask stats [-p KEY] [--json]` · `otask agents` (trong Obsidian: `Projects/KEY/KEY Stats.md`) |
| Bảo trì | `otask doctor [--fix]` · `otask archive --days 30` · `otask rebuild` · `otask path [ID]` |

Giá trị hợp lệ:
- **status**: `backlog todo in-progress review blocked done cancelled`. Alias như `wip`, `doing`, `closed` cũng được chấp nhận.
- **priority**: `P0` (critical), `P1` (high), `P2` (medium, mặc định), `P3` (low). Cũng nhận `high`/`low`/`0`–`3`.
- **type**: `task feature bug chore research docs epic`. Epic gom task con qua `--parent`; trang project hiển thị % hoàn thành của từng epic.
- **due**: `YYYY-MM-DD`, `today`, `tomorrow`, `+3d`, `+2w`, hoặc `none` để xoá.
- `-d`, `-m`, `--context` và message của `log`/`note`: `-` đọc stdin, `@path` đọc file.

Claim và xung đột: `start`/`claim` sẽ từ chối nếu task đang được agent khác giữ và có hoạt động trong 24h gần nhất. Khi đó **đừng** `--force`; hãy chọn việc khác hoặc hỏi người dùng. Chỉ dùng `--force` khi claim đã cũ (doctor sẽ báo) hoặc người dùng cho phép.

## Cấu trúc trong vault (để chỉ đường cho người dùng)

Gốc mặc định là `<vault>/Agent Tasks/`, tách riêng khỏi task cá nhân của người dùng (config ở `~/.config/otask/config.yaml`):

```
Agent Tasks/
  Dashboard.md              ← trang chủ: project, cần chú ý, đang làm/review/sắp tới (chia theo project), agent, label, hoạt động
  Projects/Projects.md      ← index project
  Projects/KEY/KEY.md       ← trang project: tiến độ, epic, kanban nhúng, bảng (phần dưới khối auto là ghi chú tự do, được giữ nguyên)
  Projects/KEY/KEY Stats.md ← thống kê riêng của project: cần chú ý, phân bố status, tạo/xong 14 ngày, burndown, epic, priority, type, assignee, label
  Projects/KEY/KEY.base     ← Base của project: Agent Kanban, Open · by status, In progress, Review, Blocked, Handoffs, Overdue, By assignee, By type, Done, Cards, All
  Projects/KEY/Tasks/KEY-n.md   ← task (nguồn dữ liệu gốc)
  Projects/KEY/Archive/     ← task đã đóng lâu (otask archive)
  Labels/Labels.md, Labels/<label>.md
  Agents/Agents.md, Agents/<agent>.md   ← inbox handoff, đang làm, đã xong, hoạt động của từng agent
  Views/Tasks.base          ← Base toàn cục: "Agent Kanban" (mọi project), "KEY · Agent Kanban" cho từng project, các view còn lại nhóm theo project
  Views/Stats.md            ← so sánh giữa các project (bảng + biểu đồ, link sang từng KEY Stats) và thống kê gộp
```

Kanban là view `kanban` gốc của Bases (Obsidian 1.14+, view tên "Agent Kanban"), không cần plugin. Màu sắc đến từ CSS snippet `otask-kanban` (bản gốc ở `scripts/otask-kanban.css`, mỗi lần rebuild được chép vào `.obsidian/snippets/`); muốn đổi màu thì sửa bản gốc rồi `otask rebuild`. Người dùng kéo thẻ hoặc sửa property `status` trong Obsidian thì lệnh `otask` kế tiếp sẽ nhận ra thay đổi, bổ sung started/completed, ghi log "(edited in Obsidian)" và dựng lại index. Khi người dùng nói vừa sửa trong Obsidian, chạy `otask rebuild`.

## Khi người dùng gọi trực tiếp skill

- Không có tham số: chạy `otask brief`, tóm tắt ngắn và hỏi họ muốn làm gì.
- Có tham số dạng lệnh (`add …`, `ls …`): chạy đúng lệnh đó.
- Yêu cầu bằng lời ("tạo 3 task cho…", "bàn giao việc này cho codex"): tự chuyển thành lệnh `otask`, chạy, rồi báo lại ID và kết quả.
- Lần đầu trên máy mới (lỗi `no vault configured`): chạy `otask init --vault <đường dẫn vault>`.

## Cài đặt trên máy mới (khi người dùng nói "setup", hoặc `otask` chưa chạy được)

Chạy được trên Windows, macOS và Linux. `$SKILL` là thư mục của skill này (thường là `~/.claude/skills/obsidian-tasks`; trên Windows là `%USERPROFILE%\.claude\skills\obsidian-tasks`). Chỉ cần **uv**: uv tự lo Python và PyYAML, kể cả tự tải Python nếu máy chưa có.

1. Kiểm tra uv bằng `uv --version`, rồi liệt kê vault: `uv run $SKILL/scripts/setup.py --list-vaults`.
   - Chưa có uv: đưa người dùng lệnh cài dưới đây rồi dừng, chờ họ cài xong. Không tự chạy lệnh cài khi chưa được đồng ý.
     - macOS: `brew install uv`
     - macOS/Linux: `curl -LsSf https://astral.sh/uv/install.sh | sh`
     - Windows: `winget install astral-sh.uv`, hoặc `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`
   - uv không dựng được môi trường (thường do máy đang offline): báo lỗi lại cho người dùng.
2. Hỏi người dùng (AskUserQuestion) những gì chưa rõ: dùng vault nào (nếu có nhiều hơn một vault, hoặc không tìm thấy vault nào thì xin đường dẫn); tên của họ để ghi log khi họ sửa trong Obsidian; tên agent mặc định trên máy này (mặc định `claude`). Thư mục gốc mặc định là `Agent Tasks`.
3. Chạy: `uv run $SKILL/scripts/setup.py --vault "<vault>" --user <tên> [--agent claude] [--add-to-path]`.
   - `--add-to-path` chỉ có tác dụng trên Windows, và chỉ dùng khi người dùng đồng ý sửa PATH.
   - Script sẽ: tạo lệnh `otask` (symlink trên macOS/Linux; `otask.cmd` và shim `otask` trong `~/.local/bin` trên Windows), dựng thư mục task trong vault, cài và bật CSS kanban, rồi chạy `otask env`.
4. Đọc output `otask env` và báo lại các mục ⚠. Hay gặp nhất:
   - Bases đang tắt: vào Settings → Core plugins.
   - Obsidian cũ hơn 1.14, nên chưa có kanban của Bases.
   - `~/.local/bin` chưa nằm trong PATH.
5. Gợi ý bước tiếp theo: `otask project add KEY "Tên"`, rồi `otask project link KEY` trong repo. Hướng dẫn đầy đủ cho người dùng nằm ở `$SKILL/README.md`.

Chạy lại `setup.py` thì an toàn: không xoá task nào, chỉ cập nhật cấu hình nếu có truyền tham số mới.
