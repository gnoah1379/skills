---
name: obsidian-tasks
description: "Quản lý task của người dùng và của AI agent trong vault Obsidian bằng CLI `obsidian-tasks` của plugin Obsidian `obsidian-tasks`: ghi lại, tìm, cập nhật, nhận việc, ghi tiến độ, bàn giao giữa các phiên hoặc agent, xem kanban và thống kê. Dùng khi người dùng muốn ghi lại hoặc xem việc cần làm của họ; khi agent cần nhận, cập nhật hoặc bàn giao việc; khi đầu phiên muốn biết việc đang dở hoặc được giao; khi hỏi tiến độ hay thống kê của một project; hoặc khi cài đặt hệ thống này trên máy mới. Phạm vi: task trong thư mục `Tasks` của vault đã cấu hình, chỉ thao tác qua script; việc dành cho agent mang tag `#agent`. Không dùng cho todo list tạm trong một phiên, hay Jira/Linear/GitHub Issues."
argument-hint: "[setup | brief | add \"title\" -p KEY [--for agent|human] | start ID | handoff ID --to NAME ... | <câu hỏi về task>]"
allowed-tools: Bash(obsidian-tasks:*), Bash(obsidian-tasks.cmd:*), Bash(node ~/.claude/skills/obsidian-tasks/setup.js:*), Bash(node ~/.claude/skills/obsidian-tasks/plugin/dist/otask.js:*), Bash(node --version), Read
---

# obsidian-tasks: task của người dùng và của agent trên Obsidian

Đầu vào: `$ARGUMENTS`

Mọi đọc/ghi task đi qua CLI **`obsidian-tasks`**. CLI này nằm trong plugin Obsidian `obsidian-tasks` của vault (`<vault>/.obsidian/plugins/otask/otask.js`, chạy bằng Node.js 18+); skill này chỉ hướng dẫn agent và mang mã nguồn của plugin (`plugin/`, một project Node, bản build ở `plugin/dist/`) để cài. Nếu `obsidian-tasks` chưa có trong PATH thì gọi `node <vault>/.obsidian/plugins/otask/otask.js …`. Nếu lệnh báo `no vault configured`, `task vault not initialised` hoặc không tìm thấy `obsidian-tasks`, hãy làm mục **Cài đặt trên máy mới** ở cuối trang trước.

CLI lo việc cấp ID, khoá file khi nhiều agent chạy song song và ghi log. Người dùng thêm task trong Obsidian bằng form của plugin, form này chạy cùng engine.

## Task của người dùng và task của agent

Cùng một hệ thống chứa hai loại task, phân biệt bằng tag **`#agent`**:

| Loại | Đánh dấu | Ai làm |
|---|---|---|
| 🤖 `agent` | có tag `#agent` | AI agent: claim, làm, log, handoff |
| 👤 `human` | không có tag | người dùng tự làm; agent chỉ ghi lại hoặc cập nhật khi được yêu cầu |

- Khi tạo task, chọn rõ bằng `--for agent|human`. Nếu bỏ trống, script đoán theo người được giao (giao cho người dùng thì là `human`, giao cho tên khác thì là `agent`); nếu chưa giao cho ai thì đoán theo người tạo.
  - Người dùng nhờ "ghi lại việc tôi cần làm" → `--for human`.
  - Việc agent phát hiện, hoặc người dùng giao cho agent làm → `--for agent`.
- Đổi loại: `obsidian-tasks update ID --for agent|human`. Loại task đi theo người làm: giao (`update -a`) hoặc handoff cho người dùng thì task thành `human`, cho agent thì gắn lại `#agent`.
- `--for` phải khớp với `-a`: `--for human` mà giao cho agent (hay ngược lại) sẽ bị từ chối. Lưu ý `-a me` là chính người đang chạy lệnh (`--as`), nên agent không dùng `--for human -a me`.
- Viết mô tả, ghi chú, context bằng markdown thoải mái: heading `#`/`##` tự được hạ cấp để không phá các mục của task.
- Agent **không** tự nhận việc của người dùng. `next`, `brief` và `start` của agent chỉ xét task `#agent`; `start` lên task `human` sẽ bị từ chối. Muốn làm thay thì phải hỏi người dùng trước, rồi `update --for agent`.
- Danh tính người dùng là `user` trong config. Các tên khác được coi là người (không phải agent) thì khai báo trong `humans: [...]`. Chạy `--as <tên người dùng>` để xem góc nhìn của họ: việc của họ, việc agent chờ họ review, và việc agent đang làm.

Quy tắc cứng:
- **Không** dùng Edit/Write lên file trong thư mục task của vault; mỗi thay đổi đều có lệnh `obsidian-tasks` tương ứng (`update`, `log`, `note`, `check`…). Đọc chi tiết bằng `Read` thì được (`obsidian-tasks path ID` in ra đường dẫn).
- Luôn hành động dưới danh tính của mình: `--as <agent>` hoặc biến `OTASK_AGENT`. Claude mặc định là `claude` (theo config). Nếu chạy nhiều phiên Claude song song, đặt tên riêng, ví dụ `--as claude-api`.
- Cần dữ liệu cho máy đọc thì thêm `--json`.
- Không tự bịa project key hay label: xem trước bằng `obsidian-tasks project list` và `obsidian-tasks label list`. Label lạ sẽ bị từ chối; chỉ thêm `--create-labels` khi người dùng đồng ý.

## Vòng đời một phiên làm việc của agent

1. **Đầu phiên:** `obsidian-tasks brief [-p KEY]` liệt kê:
   - handoff gửi cho bạn;
   - việc bạn đang làm dở;
   - việc tiếp theo;
   - việc chờ review hoặc bị chặn;
   - việc agent khác đang làm (để tránh giẫm chân).
2. **Nhận việc:** `obsidian-tasks next --claim [-p KEY]` tự chọn theo thứ tự: handoff gửi cho bạn, rồi việc đang dở của bạn, rồi task `#agent` ưu tiên cao nhất đã hết phụ thuộc. Muốn chọn đích danh thì dùng `obsidian-tasks start ID`. Lệnh in ra handoff mới nhất; đọc kỹ trước khi làm.
3. **Trong lúc làm:**
   - Sau mỗi mốc có ý nghĩa, ghi `obsidian-tasks log ID "đã làm gì"`.
   - Việc phát sinh thì tạo task mới bằng `obsidian-tasks add --for agent` (thêm `--parent` hoặc `--dep` khi có liên quan), đừng ôm hết vào một task.
   - Việc cần người dùng tự làm (quyết định, cấp quyền, liên hệ ai đó) thì tạo task `--for human`.
   - Tick tiêu chí nghiệm thu bằng `obsidian-tasks check ID 2`.
4. **Kết thúc:**
   - Xong: `obsidian-tasks done ID -m "kết quả, cách kiểm chứng"`; nếu đã đạt hết tiêu chí thì thêm `--check-all`. Cần người dùng duyệt thì dùng `obsidian-tasks move ID --to review -m "..."`.
   - Chưa xong, hoặc hết phiên/context: **bắt buộc handoff**. Ví dụ:
     ```bash
     obsidian-tasks handoff ID --to codex \
       --summary "Trạng thái hiện tại, đã làm được gì" \
       --next "bước tiếp 1" --next "bước tiếp 2" \
       --blocker "câu hỏi còn mở" --files src/a.py,docs/b.md \
       --context @/path/notes.md        # tuỳ chọn: markdown dài, '-' để đọc stdin
     ```
     Bỏ `--to` thì bất kỳ agent nào khác cũng nhận được (`any`: không hiện cho người, cũng không hiện lại cho chính agent gửi). Handoff sẽ nhả claim, gán lại người nhận và chuyển `in-progress` về `todo`.
   - Bị chặn: `obsidian-tasks move ID --to blocked -m "lý do"`.

## Lệnh

| Việc | Lệnh |
| --- | --- |
| Tạo project | `obsidian-tasks project add WEB "Website" -d "mô tả" --repo ~/projects/web` |
| Gắn repo hiện tại với project | `obsidian-tasks project link WEB` (ghi `.otask-project`; lệnh chạy trong repo đó sẽ mặc định `-p WEB`) |
| Xem project | `obsidian-tasks project list` · `obsidian-tasks project show [KEY]` · `obsidian-tasks project set KEY --status paused` |
| Label | `obsidian-tasks label add area/backend -d "..."` · `label list` · `label rename old new` · `label rm x` |
| Tạo task | `obsidian-tasks add "Tiêu đề" -p KEY --for agent\|human -t feature -P P1 -l backend,ai -a me --due +3d --ac "tiêu chí" -d @desc.md --parent KEY-1 --dep KEY-2` |
| Danh sách | `obsidian-tasks ls [-p KEY] [--for agent\|human] [-s todo,review] [-l label] [-a me\|none\|tên] [-P P0] [-t bug] [--all] [--sort updated] [-n 20]` |
| Chi tiết | `obsidian-tasks show ID [ID…]` |
| Sửa | `obsidian-tasks update ID --for … --title … -P … -s … -a … --due … --parent … --add-label … --rm-label … --add-dep … --rm-dep … -d @file --add-ac "…"` |
| Đổi trạng thái | `obsidian-tasks move ID [ID…] --to review -m "ghi chú"` |
| Nhận / nhả | `obsidian-tasks claim ID` · `obsidian-tasks start ID` · `obsidian-tasks release ID [--unassign] [-s todo]` |
| Ghi chép | `obsidian-tasks log ID "một dòng"` · `obsidian-tasks note ID @file.md` (markdown dài vào mục Notes) |
| Tiêu chí | `obsidian-tasks check ID` (liệt kê) · `obsidian-tasks check ID 1,3` · `--all` · `--uncheck` |
| Đóng | `obsidian-tasks done ID -m "…" [--check-all]` · `obsidian-tasks cancel ID -m "lý do"` |
| Tìm | `obsidian-tasks search "từ khoá" [-p KEY]` |
| Thống kê | `obsidian-tasks stats [-p KEY] [--json]` · `obsidian-tasks agents` (trong Obsidian: trang project `Projects/KEY/KEY.md`) |
| Bảo trì | `obsidian-tasks doctor [--fix]` · `obsidian-tasks archive --days 30` · `obsidian-tasks rebuild` · `obsidian-tasks path [ID]` · `obsidian-tasks env` |

Giá trị hợp lệ:
- **status**: `todo in-progress review blocked done cancelled`. Task mới bắt đầu ở `todo` (không có backlog). Alias như `wip`, `doing`, `closed` cũng được chấp nhận; `backlog` cũ được tự chuyển thành `todo`.
- **priority**: `P0` (critical), `P1` (high), `P2` (medium, mặc định), `P3` (low). Cũng nhận `high`/`low`/`0`–`3`.
- **type**: `task feature bug chore research docs epic`. Epic gom task con qua `--parent`; mục *Epics* trên trang project hiển thị % hoàn thành của từng epic.
- **due**: `YYYY-MM-DD`, `today`, `tomorrow`, `+3d`, `+2w`, hoặc `none` để xoá.
- `-d`, `-m`, `--context` và message của `log`/`note`: `-` đọc stdin, `@path` đọc file.

Claim và xung đột: `start`/`claim` sẽ từ chối nếu task đang được agent khác giữ và có hoạt động trong 24h gần nhất. Khi đó **đừng** `--force`; hãy chọn việc khác hoặc hỏi người dùng. Chỉ dùng `--force` khi claim đã cũ (doctor sẽ báo) hoặc người dùng cho phép.

## Cấu trúc trong vault (để chỉ đường cho người dùng)

Gốc mặc định là `<vault>/Tasks/` (config ở `~/.config/otask/config.yaml`):

```
Tasks/
  Dashboard.md                ← dashboard tổng (chỉ nhúng view)
  Project List.base           ← danh sách project
  All Tasks.base              ← base duy nhất cho task: "… · Board", "… · Table", "… · Summary"
  Projects/KEY/KEY.md         ← trang project: frontmatter là thông tin project, khối tự sinh là dashboard của project
                                (view lọc theo this.key), mục ## Notes là ghi chú tự do của người dùng
  Projects/KEY/Tasks/KEY-n.md ← task (dữ liệu gốc; lịch sử thao tác ở mục ## Log của chính task)
  Projects/KEY/Archive/       ← task đã đóng lâu (obsidian-tasks archive)
  .otask/labels.json          ← label đã đăng ký (xem bằng `obsidian-tasks label list`)
```

Mọi chế độ xem là view của Base, nên thêm/sửa/xoá task là mọi nơi tự cập nhật; không cần `obsidian-tasks rebuild` sau khi sửa task. `rebuild` chỉ cần khi file base/dashboard bị xoá hoặc sau khi nâng cấp skill.

Kanban là view `kanban` gốc của Bases (Obsidian 1.14+); plugin `obsidian-tasks` chỉ thêm màu và form thêm task.
- Màu sắc đến từ `styles.css` của plugin `obsidian-tasks` (bản gốc `plugin/styles.css` trong skill; sửa xong chạy `npm run build` trong `plugin/` rồi `node $SKILL/setup.js` để chép vào vault).
- Thẻ việc của agent có chip 🤖.
- Người dùng kéo thẻ, sửa property `status` hoặc bật/tắt tag `#agent` trong Obsidian thì Base cập nhật ngay; lệnh `obsidian-tasks` kế tiếp ghi bổ sung `started`/`completed` và log (`obsidian-tasks sync` làm việc này ngay).

## Khi người dùng gọi trực tiếp skill

- Không có tham số: chạy `obsidian-tasks brief --as <tên người dùng trong config>`, tóm tắt ngắn: việc của họ, việc agent chờ họ review, việc agent đang làm. Rồi hỏi họ muốn làm gì.
- Có tham số dạng lệnh (`add …`, `ls …`): chạy đúng lệnh đó.
- Yêu cầu bằng lời ("ghi lại 3 việc tôi cần làm…", "giao việc này cho codex"): tự chuyển thành lệnh `obsidian-tasks` với `--for` phù hợp, chạy, rồi báo lại ID và kết quả.

## Cài đặt trên máy mới (khi người dùng nói "setup", hoặc `obsidian-tasks` chưa chạy được)

Chạy được trên Windows, macOS và Linux. `$SKILL` là thư mục của skill này (thường là `~/.claude/skills/obsidian-tasks`; trên Windows là `%USERPROFILE%\.claude\skills\obsidian-tasks`). Chỉ cần **Node.js 18+** (không cần `npm install`).

1. Kiểm tra bằng `node --version`, rồi liệt kê vault: `node $SKILL/setup.js --list-vaults`.
   - Chưa có Node.js hoặc bản cũ hơn 18: đưa người dùng cách cài dưới đây rồi dừng, chờ họ cài xong. Không tự chạy lệnh cài khi chưa được đồng ý.
     - Mọi OS: https://nodejs.org (bản LTS)
     - macOS: `brew install node`
     - Windows: `winget install OpenJS.NodeJS.LTS`
2. Hỏi người dùng (AskUserQuestion) những gì chưa rõ:
   - dùng vault nào (nếu có nhiều hơn một vault, hoặc không tìm thấy vault nào thì xin đường dẫn);
   - tên của họ (dùng làm danh tính `user` cho task của họ; bỏ trống thì lấy tên đăng nhập máy);
   - có người nào khác (đồng nghiệp) cũng được giao task không, để khai báo bằng `--human` (không bắt buộc);
   - tên agent mặc định trên máy này (mặc định `claude`).

   Thư mục gốc mặc định là `Tasks`.
3. Chạy: `node $SKILL/setup.js --vault "<vault>" --user <tên> [--human <tên> ...] [--agent claude] [--add-to-path]`.
   - `--add-to-path` chỉ có tác dụng trên Windows, và chỉ dùng khi người dùng đồng ý sửa PATH.
   - Bộ cài sẽ: chép `plugin/` vào `<vault>/.obsidian/plugins/otask/` và bật plugin, dựng thư mục task và config, tạo lệnh `obsidian-tasks` trong `~/.local/bin` (launcher chạy `otask.js` của vault; Windows thêm `obsidian-tasks.cmd`), rồi chạy `obsidian-tasks env`.
   - Nhắc người dùng: bật Community plugins nếu đang tắt; nếu Obsidian đang mở thì tắt/bật lại plugin `obsidian-tasks` hoặc khởi động lại Obsidian.
4. Đọc output `obsidian-tasks env` và báo lại các mục ⚠. Hay gặp nhất:
   - Bases đang tắt: vào Settings → Core plugins.
   - Obsidian cũ hơn 1.14, nên chưa có kanban của Bases.
   - `~/.local/bin` chưa nằm trong PATH.
   - Chưa đặt tên người dùng: chạy `obsidian-tasks init --user <tên>`.
5. Gợi ý bước tiếp theo: `obsidian-tasks project add KEY "Tên"`, rồi `obsidian-tasks project link KEY` trong repo; thêm việc của họ bằng `obsidian-tasks add "…" -p KEY --for human`, việc cho agent bằng `--for agent`. Hướng dẫn đầy đủ cho người dùng nằm ở `$SKILL/README.md`.

Chạy lại `setup.js` thì an toàn: không xoá task nào, chỉ cập nhật cấu hình nếu có truyền tham số mới. Đây cũng là cách **cập nhật** plugin trong vault sau khi skill được cập nhật.
