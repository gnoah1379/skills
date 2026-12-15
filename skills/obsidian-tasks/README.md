# obsidian-tasks: quản lý task cho bạn và cho AI agent, ngay trong Obsidian

Một hệ thống task dùng chung: **bạn** ghi lại và theo dõi việc của mình, còn **AI agent** (Claude, Codex, …) nhận việc, ghi tiến độ và **bàn giao giữa các phiên hoặc giữa các agent**. Mọi dữ liệu là file markdown trong vault Obsidian; agent làm việc qua CLI `obsidian-tasks`, còn bạn xem dashboard, kanban có màu, Bases và thống kê ngay trong Obsidian.

**Sản phẩm là một plugin Obsidian (`obsidian-tasks`)**, chứa toàn bộ: CLI `otask.js` mà agent gọi, form thêm task, CSS cho board. **Skill `obsidian-tasks` là phần phụ trợ cho agent**: hướng dẫn agent dùng CLI, và mang theo bản gốc của plugin để cài vào vault.

- **Hai loại task, một chỗ.** Việc dành cho agent mang tag `#agent` (🤖); việc không có tag là của bạn (👤). Agent không tự nhận việc của bạn.
- **Agent không tự sửa markdown.** Mọi thao tác đi qua `obsidian-tasks`; nó lo cấp ID, khoá file khi nhiều agent chạy song song, và ghi log. Form trong Obsidian chạy đúng engine đó.
- **Mọi thứ đi từ Base.** Project và task là dữ liệu; board, bảng, tổng hợp và dashboard đều là view của Base, nên luôn cập nhật mà không cần sinh lại.
- **Bạn sửa trong Obsidian cũng được.** Kéo thẻ kanban, đổi property hoặc bật/tắt tag `#agent`: lần chạy `obsidian-tasks` kế tiếp sẽ ghi nhận.
- **Vault tự đủ.** Plugin nằm trong `.obsidian/plugins/otask/`, nên vault đồng bộ sang máy khác (git, Obsidian Sync) mang theo đúng phiên bản CLI. Lệnh chính là `obsidian-tasks`; bộ cài vẫn tạo alias `otask` cho script cũ.

---

## 1. Yêu cầu

| | |
|---|---|
| Hệ điều hành | Windows 10/11, macOS, Linux (desktop) |
| [Node.js](https://nodejs.org) **18+** | Chạy CLI `obsidian-tasks` cho agent và bộ cài. Không cần `npm install`: bản build trong `plugin/dist/` đã gói sẵn dependency |
| Obsidian | **1.14+** (kanban của Bases), core plugin **Bases** đang bật, **Community plugins** được bật (để chạy plugin `obsidian-tasks`) |
| Claude Code | Không bắt buộc. Không có Claude Code thì vẫn dùng CLI `obsidian-tasks` trực tiếp được |

Plugin trong Obsidian chạy bằng chính Electron của Obsidian; Node.js chỉ cần cho lệnh `obsidian-tasks` ở terminal.

## 2. Cài đặt

### 2.1 Đặt skill vào đúng chỗ

Copy (hoặc `git clone`) cả thư mục `obsidian-tasks` vào thư mục skills global của Claude Code:

| OS | Đường dẫn |
|---|---|
| macOS / Linux | `~/.claude/skills/obsidian-tasks/` |
| Windows | `%USERPROFILE%\.claude\skills\obsidian-tasks\` |

Cấu trúc:

```
obsidian-tasks/
  SKILL.md, README.md        hướng dẫn cho agent / cho bạn
  setup.js                   bộ cài: chép plugin vào vault, tạo lệnh `obsidian-tasks`
  plugin/                    plugin Obsidian `obsidian-tasks`: một project Node
    package.json             dependency: js-yaml, commander, proper-lockfile, write-file-atomic, date-fns
    manifest.json  styles.css
    src/otask.js             engine: mọi lệnh của obsidian-tasks
    src/cli.js               lệnh `obsidian-tasks` cho agent
    src/main.js              plugin: form thêm task, lệnh trong Obsidian (gọi thẳng engine)
    dist/                    bản build (esbuild, đã gói dependency), có sẵn trong repo:
                             main.js, otask.js, manifest.json, styles.css
```

Cài đặt chỉ cần Node: bộ cài dùng `plugin/dist/` có sẵn, không cần `npm install`.

### 2.2 Cách nhanh nhất: nhờ Claude

Mở Claude Code và gõ:

```
/obsidian-tasks setup
```

Claude sẽ tìm các vault trên máy, hỏi bạn chọn vault nào, tên bạn là gì, rồi chạy bộ cài và báo kết quả.

### 2.3 Tự chạy bộ cài

**Bước 0: cài Node.js 18+** nếu `node --version` chưa chạy được: tải ở https://nodejs.org, hoặc `brew install node` (macOS), `winget install OpenJS.NodeJS.LTS` (Windows), package manager / nvm (Linux). Sau đó mở terminal mới.

macOS / Linux:

```bash
cd ~/.claude/skills/obsidian-tasks
node setup.js --list-vaults                       # xem các vault Obsidian tìm thấy
node setup.js --vault ~/Notes --user hoang         # cài và khởi tạo
```

Windows (PowerShell):

```powershell
cd $env:USERPROFILE\.claude\skills\obsidian-tasks
node setup.js --list-vaults
node setup.js --vault "C:\Users\me\Documents\Notes" --user hoang --add-to-path
```

Tuỳ chọn của `setup.js`:

| Tuỳ chọn | Ý nghĩa |
|---|---|
| `--vault PATH` | Vault Obsidian. Bỏ trống thì tự chọn nếu máy chỉ có một vault |
| `--root NAME` | Thư mục chứa task trong vault, mặc định `Tasks` |
| `--user NAME` | Tên của bạn: chủ của các task 👤 và tên ghi log khi bạn sửa trong Obsidian. Bỏ trống thì lấy tên đăng nhập máy |
| `--human NAME` | Người khác (đồng nghiệp…) cũng được giao task 👤, không phải agent. Lặp lại được: `--human lan --human minh` |
| `--agent NAME` | Tên agent mặc định khi gọi CLI trên máy này (mặc định `claude`) |
| `--add-to-path` | Windows: thêm `%USERPROFILE%\.local\bin` vào PATH của user |
| `--bin DIR` | Đặt lệnh `obsidian-tasks` ở thư mục khác (mặc định `~/.local/bin`) |
| `--force-link` | Ghi đè một lệnh `obsidian-tasks` khác đã có sẵn |

Bộ cài làm 4 bước:
1. Kiểm tra Node.js.
2. `obsidian-tasks init` (chạy từ `plugin/dist/` của skill): chép plugin vào `<vault>/.obsidian/plugins/otask/` và bật plugin, tạo thư mục `Tasks/` và config, khai báo kiểu cho các property.
3. Tạo lệnh `obsidian-tasks` trong `~/.local/bin`: một launcher nhỏ chạy `node <vault>/.obsidian/plugins/otask/otask.js` (Windows: `obsidian-tasks.cmd` cho cmd/PowerShell và shim `obsidian-tasks` cho Git Bash).
4. Chạy `obsidian-tasks env` để kiểm tra, rồi in các bước tiếp theo.

Nếu Obsidian đang mở lúc cài, tắt/bật lại plugin `obsidian-tasks` (hoặc khởi động lại Obsidian) để nạp bản mới.

**Cập nhật:** sau khi cập nhật skill (`git pull`…), chạy lại `node setup.js` để chép plugin mới vào vault. Chạy lại lúc nào cũng an toàn: không xoá task nào, config giữ nguyên trừ khi bạn truyền tuỳ chọn mới.

> Nếu `obsidian-tasks` chưa có trong PATH, bạn luôn gọi trực tiếp được: `node <vault>/.obsidian/plugins/otask/otask.js <lệnh>`.

### 2.4 Kiểm tra

```bash
obsidian-tasks env       # Node.js, PATH, config, vault, Bases, plugin obsidian-tasks, phiên bản Obsidian
obsidian-tasks vaults    # các vault tìm thấy trên máy
```

Cấu hình lưu ở `~/.config/otask/config.yaml` (trên Windows: `%USERPROFILE%\.config\obsidian-tasks\config.yaml`):

```yaml
vault: /home/me/Notes
root: Tasks
agent: claude          # tên agent mặc định cho CLI
user: hoang            # bạn: chủ của task 👤, và tên ghi log khi bạn sửa trong Obsidian
humans: []             # tên người khác (đồng nghiệp…) cũng được coi là người, không phải agent
strict_labels: true    # từ chối label chưa đăng ký (tránh mỗi agent đặt tên một kiểu)
```

Có thể ghi đè bằng biến môi trường: `OTASK_VAULT`, `OTASK_ROOT`, `OTASK_AGENT`, `OTASK_USER`, `OTASK_PROJECT`, `OTASK_CONFIG`.

## 3. Bắt đầu trong 2 phút

```bash
obsidian-tasks project add WEB "Website revamp" -d "Trang marketing mới" --repo ~/code/web
obsidian-tasks label add area/frontend -d "UI"
obsidian-tasks label add area/backend  -d "API, DB"

cd ~/code/web && obsidian-tasks project link WEB     # từ giờ chạy lệnh trong repo này sẽ mặc định -p WEB

obsidian-tasks add "Trang landing" --for agent -t feature -P P1 -l area/frontend --ac "Responsive" --ac "Lighthouse > 90"
obsidian-tasks add "API đăng ký" --for agent -l area/backend --due +3d
obsidian-tasks add "Chốt màu brand với designer" --for human --due +2d     # việc của bạn
obsidian-tasks brief --as hoang      # góc nhìn của bạn: việc của bạn, việc agent chờ review, agent đang làm gì
obsidian-tasks brief                 # góc nhìn của agent (claude)
```

Rồi mở Obsidian và vào `Tasks/Dashboard`.

Bạn không cần dùng CLI: chỉ cần nói với Claude "ghi lại việc tôi cần làm: …" hoặc "giao việc này cho agent: …", Claude sẽ tạo task đúng loại.

## 4. Task của bạn và task của agent

| | 👤 Của bạn (`human`) | 🤖 Của agent (`agent`) |
|---|---|---|
| Đánh dấu | không có tag `#agent` | có tag `#agent` |
| Tạo | `obsidian-tasks add … --for human`, hoặc nhờ Claude "ghi lại việc tôi cần làm" | `obsidian-tasks add … --for agent`, hoặc agent tự tạo khi phát hiện việc |
| Ai nhận | bạn | agent, qua `obsidian-tasks next --claim` / `obsidian-tasks start` |
| Xem trong Obsidian | Dashboard hoặc trang project → *My tasks*, board `Mine · Board` | `Agents · Board`, `Agent tasks · Table`, *Assignees* |

- Không truyền `--for` thì script đoán: giao cho bạn (hoặc người trong `humans`) là 👤, giao cho tên khác là 🤖; chưa giao cho ai thì theo người tạo.
- Đổi loại: `obsidian-tasks update ID --for agent|human`, hoặc bật/tắt tag `#agent` ngay trong Obsidian.
- Handoff cho bạn (`--to hoang`) thì task thành 👤; handoff cho agent thì gắn lại `#agent`.
- Agent chỉ nhận việc 🤖; muốn agent làm thay việc của bạn thì đổi sang `--for agent`.
- Agent đẩy việc sang review thì việc đó hiện ở Dashboard → *Agent work waiting for your review*.

## 5. Quy trình làm việc của agent

Tóm tắt cho agent (chi tiết trong `SKILL.md`):

| Thời điểm | Lệnh |
|---|---|
| Đầu phiên | `obsidian-tasks brief`: handoff gửi cho mình, việc đang dở, việc tiếp theo, việc chờ review hoặc bị chặn, việc agent khác đang làm |
| Nhận việc | `obsidian-tasks next --claim` (tự chọn trong các việc 🤖) hoặc `obsidian-tasks start WEB-3` |
| Trong lúc làm | `obsidian-tasks log WEB-3 "đã xong phần X"` · `obsidian-tasks check WEB-3 1` · `obsidian-tasks add --for agent ...` cho việc phát sinh, `--for human` cho việc cần bạn làm |
| Xong | `obsidian-tasks done WEB-3 -m "kết quả, cách kiểm chứng" --check-all` hoặc `obsidian-tasks move WEB-3 --to review` |
| Hết phiên, chưa xong | `obsidian-tasks handoff WEB-3 --to codex --summary "..." --next "..." --blocker "..." --files a.py,b.md` |
| Bị chặn | `obsidian-tasks move WEB-3 --to blocked -m "lý do"` |

**Nhiều agent cùng lúc:**
- Mỗi agent dùng một tên riêng, qua `--as <tên>` hoặc `OTASK_AGENT=<tên>`.
- `start`/`claim` sẽ từ chối task đang được agent khác giữ (có hoạt động trong 24h gần nhất).
- Handoff gửi cho `--to <tên>` sẽ xuất hiện trong `obsidian-tasks brief` của người nhận; bỏ `--to` thì bất kỳ agent nào cũng nhận được.

**Dùng với Codex hoặc agent khác:** thêm đoạn sau vào `AGENTS.md` (hoặc file hướng dẫn tương đương):

```markdown
## Task tracking
Dùng CLI `obsidian-tasks` với `OTASK_AGENT=codex` cho mọi việc liên quan tới task.
Đầu phiên: `obsidian-tasks brief`. Nhận việc: `obsidian-tasks next --claim`. Ghi tiến độ: `obsidian-tasks log ID "..."`.
Kết thúc: `obsidian-tasks done ID -m "..."`, hoặc `obsidian-tasks handoff ID --to claude --summary ... --next ...`.
Chỉ nhận task có tag #agent. Không sửa trực tiếp file trong thư mục "Tasks" của vault.
```

## 6. Tra cứu lệnh

| Nhóm | Lệnh |
|---|---|
| Cài đặt | `obsidian-tasks init` · `obsidian-tasks env` · `obsidian-tasks vaults` |
| Project | `project add KEY "Tên" [-d mô tả] [--repo path]` · `project list` · `project show [KEY]` · `project set KEY --status paused` · `project link KEY` |
| Label | `label add area/backend -d "..."` · `label list` · `label rename cũ mới` · `label rm x` |
| Tạo | `add "Tiêu đề" -p KEY --for agent\|human -t feature -P P1 -l a,b -a me --due +3d --ac "..." -d @desc.md --parent KEY-1 --dep KEY-2` |
| Xem | `ls [-p KEY] [--for agent\|human] [-s todo,review] [-l label] [-a me\|none\|tên] [-P P0] [-t bug] [--all] [--sort updated]` · `show ID…` · `search "từ"` |
| Sửa | `update ID --for … --title … -P … -s … -a … --due … --parent … --add-label … --rm-label … --add-dep … --rm-dep … -d @file --add-ac "…"` |
| Trạng thái | `move ID… --to review -m "…"` · `start ID` · `claim ID` · `release ID` · `done ID… [-m] [--check-all]` · `cancel ID -m "…"` |
| Ghi chép | `log ID "một dòng"` · `note ID @file.md` · `check ID [1,3] [--all] [--uncheck]` |
| Bàn giao | `handoff ID --to AGENT --summary "…" --next "…" --blocker "…" --files a,b --context @notes.md` |
| Điều phối | `brief [-p KEY]` · `next [-p KEY] [--claim]` · `agents` |
| Thống kê | `stats [-p KEY] [--json]` |
| Bảo trì | `doctor [--fix]` · `archive --days 30` · `rebuild` · `path [ID]` |

Mọi lệnh đều nhận `--as <agent>` và `--json`. Với `-d`, `-m`, `--context` và nội dung của `log`/`note`: `-` đọc từ stdin, `@file` đọc từ file.

**Giá trị hợp lệ:**
- **status**: `todo` `in-progress` `review` `blocked` `done` `cancelled`. Task mới bắt đầu ở `todo`; không có backlog. Nhận cả alias như `wip`, `doing`, `closed`; task cũ còn `backlog` được tự chuyển thành `todo` ở lần chạy `obsidian-tasks` kế tiếp (có ghi log trong task).
- **priority**: `P0` critical · `P1` high · `P2` medium (mặc định) · `P3` low.
- **type**: `task` `feature` `bug` `chore` `research` `docs` `epic`.
- **due**: `YYYY-MM-DD`, `today`, `tomorrow`, `+3d`, `+2w`, hoặc `none` để xoá.

## 7. Trong Obsidian có gì

```
Tasks/
  Dashboard.md                 dashboard tổng: gộp mọi project
  Project List.base            danh sách project
  All Tasks.base               base duy nhất cho task: mọi board, bảng, tổng hợp
  Projects/KEY/KEY.md          trang project = dashboard của project + ghi chú của bạn (mục Notes)
  Projects/KEY/Tasks/KEY-n.md  task: dữ liệu gốc; lịch sử thao tác (## Log) nằm ở đây
  Projects/KEY/Archive/        task đã đóng lâu (obsidian-tasks archive)
```

**Mọi thứ đi từ Base.** Project và task là dữ liệu; mọi chế độ xem là view của `All Tasks.base` hoặc `Project List.base`, và các trang chỉ nhúng view. Thêm task chỉ là ghi một file task; thêm, sửa, xoá task (bằng `obsidian-tasks` hay ngay trong Obsidian) thì mọi chỗ cập nhật ngay, không file base hay dashboard nào phải sinh lại. `obsidian-tasks` chỉ ghi chúng khi tạo project mới hoặc khi nâng cấp.

**Một base cho mọi project:** khi view được nhúng vào trang project (frontmatter `key: KEY`), nó chỉ hiện task của project đó (filter `this.key`); nhúng vào `Dashboard.md` hoặc mở thẳng `All Tasks.base` thì hiện mọi project, các danh sách nhóm theo project.

**Tên view cho biết loại:** `… · Board` là kanban, `… · Table` là danh sách task, `… · Summary` là bảng tổng hợp chỉ hiện dòng tổng.

| Loại | View |
|---|---|
| Board | `All · Board`, `Mine · Board` (việc 👤), `Agents · Board` (việc 🤖) |
| Summary | `Projects · Summary` (theo project), `Totals · Summary` (một dòng), `Epics · Summary`, `Assignees · Summary` |
| Table | `My tasks`, `To review`, `Needs attention`, `In progress`, `Up next`, `Recently done`, `Agent tasks`, `By status`, `By assignee`, `By type`, `Handoffs`, `Done`, `All` (đều có hậu tố ` · Table`) |
| Project List | `Active · Table`, `All · Table` |

**Trang project** (`Projects/KEY/KEY.md`): frontmatter là thông tin project; khối tự sinh ở đầu trang gồm tiến độ, board, My tasks, việc agent chờ review, Needs attention (quá hạn, blocked, in-progress không cập nhật quá 48 giờ, handoff đang chờ), In progress, Up next, Epics (tiến độ từng epic), Assignees, mới xong trong 14 ngày. Ghi chú bạn viết dưới mục **Notes** được giữ nguyên. `Dashboard.md` có các mục tương tự cho mọi project, cộng danh sách project và tiến độ theo project.

**Bảng Summary:** mỗi cột là một công thức 0/1 trên từng task, cộng lại bằng summary của Base, nhóm theo project, epic hoặc assignee; cột *Progress* là summary vẽ thanh tiến độ. CSS của plugin ẩn các dòng task, chỉ để lại dòng tổng của mỗi nhóm; dòng cuối là tổng toàn bộ.

**Board:**
- **Màu cột theo status:** todo xanh dương, in-progress cam, review tím, blocked đỏ, done xanh lá.
- **Màu thẻ theo priority:** sọc trái và badge (P0 đỏ, P1 cam, P2 xanh, P3 xám).
- **Đánh dấu thêm:** task quá hạn có viền đỏ, task đang chờ handoff có vạch tím ở đáy thẻ. Cột Done chỉ giữ task xong trong 14 ngày.
- **Chip 🤖** trên thẻ việc của agent, 👤 trên việc của bạn.
- **Kéo thẻ sang cột khác là đổi status.** Lệnh `obsidian-tasks` kế tiếp ghi bổ sung `started`/`completed` và log cho task đó.

**Thêm task ngay trong Obsidian:** bấm biểu tượng ➕ trên thanh ribbon bên trái, hoặc Command palette → *obsidian-tasks: New task*.
- Form gồm: title, project (mặc định là project của trang đang mở), 👤 Me / 🤖 Agents, type, priority, status, assignee, hạn, epic, label (bấm để chọn), mô tả. Enter trong ô title hoặc Ctrl/Cmd+Enter để tạo; task mới được mở trong tab mới.
- Form chạy chính engine `otask.js` ngay trong Obsidian (không mở tiến trình mới), nên ID, khoá vault khi agent chạy song song, giá trị mặc định và log giống hệt khi agent thêm task.
- Command *obsidian-tasks: Record edits made in Obsidian* chạy `obsidian-tasks sync` (ghi `started`/`completed` và log cho các thẻ bạn vừa kéo).
- Settings → obsidian-tasks: file config (mặc định `~/.config/otask/config.yaml`), tên bạn, mở task sau khi tạo, nút *Check* chạy `obsidian-tasks env`. Chỉ chạy trên desktop.
- Nút **+ New** có sẵn của Base tạo note `Untitled` chưa có project và ID, `obsidian-tasks` chưa nhận; hãy dùng form của plugin.

**Label** không có trang riêng: là property `labels` của task, lọc bằng nút Filter của Base. Label đã đăng ký (kèm mô tả) nằm trong `Tasks/.otask/labels.json`, xem bằng `obsidian-tasks label list`.

**Thống kê chi tiết** (thời gian chu kỳ, theo priority/type/label, 14 ngày gần nhất): `obsidian-tasks stats [-p KEY]`.

**Chỉnh view trong Obsidian:** đổi độ rộng cột, sort… thì Obsidian tự lưu vào file `.base`, và `obsidian-tasks` giữ nguyên các chỉnh sửa đó; nó chỉ ghi lại file khi chính nội dung nó sinh ra thay đổi (project mới, nâng cấp obsidian-tasks). Muốn đưa về bản gốc: xoá file rồi chạy `obsidian-tasks rebuild`.

## 8. Cấu trúc một task

```markdown
---
id: WEB-3
title: API đăng ký
project: WEB
type: feature
status: in-progress
priority: P1
assignee: claude
labels: [area/backend]
parent: "[[WEB-1]]"
depends_on: ["[[WEB-2]]"]
due: 2026-12-20
claimed_by: claude
handoff_from: codex
created: 2026-12-11T10:00:00
updated: 2026-12-11T14:30:00
started: 2026-12-11T11:00:00
tags: [otask/task, agent, label/area/backend]   # "agent" = việc cho AI agent; bỏ đi = việc của bạn
---
# WEB-3 · API đăng ký

## Description
## Acceptance criteria      - [ ] … (obsidian-tasks check)
## Handoff                  ### thời gian · từ → đến  (summary, next steps, blockers, files)
## Notes                    ghi chú dài (obsidian-tasks note / done -m)
## Log                      - 2026-12-11 14:30 · claude · status todo → in-progress
```

## 9. Tuỳ biến

- **Màu kanban:** sửa `plugin/styles.css` trong skill (các biến `--ot-*` ở đầu file), chạy `npm run build` trong `plugin/`, rồi chạy lại `node setup.js` để chép vào vault. CSS chỉ áp dụng cho các view có tên kết thúc bằng "· Board" hoặc "· Summary", nên các Base khác của bạn không bị ảnh hưởng.
- **Đổi thư mục gốc:** di chuyển thư mục trong vault, sửa `root:` trong config, rồi chạy `obsidian-tasks rebuild`.
- **Cho phép tạo label tự do:** đặt `strict_labels: false` trong config.
- **Sửa code:** sửa `plugin/src/` trong skill, không sửa bản trong vault (bị ghi đè khi cài lại). Sau đó `cd plugin && npm install && npm run build` (hoặc `npm run dev` để tự build khi lưu), rồi chạy lại `node setup.js` để chép vào vault. Commit cả `plugin/dist/`. Thêm dependency bằng `npm install <gói>`: esbuild sẽ gói nó vào `dist/`.

## 10. Xử lý sự cố

| Triệu chứng | Cách xử lý |
|---|---|
| `obsidian-tasks: command not found` | Thêm `~/.local/bin` vào PATH (bộ cài có in hướng dẫn; Windows dùng `--add-to-path`), hoặc gọi `node <vault>/.obsidian/plugins/otask/otask.js` trực tiếp |
| `obsidian-tasks` không chạy sau khi cập nhật (lệnh cũ `otask` trỏ vào `scripts/otask.py` của bản Python) | Chạy lại `node setup.js`: bộ cài tự thay lệnh cũ |
| `node: command not found` | Cài Node.js 18+ (mục 2.3, bước 0) rồi mở terminal mới |
| Agent và Obsidian chạy hai phiên bản khác nhau | Bản trong vault là bản đang dùng; sau khi cập nhật skill hãy chạy lại `node setup.js` |
| `no vault configured` | Chạy `node setup.js --vault <đường dẫn>` |
| Không thấy nút ➕ / lệnh *obsidian-tasks: New task* | Settings → Community plugins: bật Community plugins và bật `obsidian-tasks`. Nếu Obsidian đang mở lúc cài, tắt/bật lại plugin hoặc khởi động lại Obsidian |
| Form báo lỗi khi tạo task | Settings → obsidian-tasks → *Check* (chạy `obsidian-tasks env`) và đọc mục ⚠ |
| Board không có màu | Plugin `obsidian-tasks` phải đang bật (CSS đi kèm plugin); tên view phải kết thúc bằng "· Board" |
| Không thấy kanban hoặc Base | Cần Obsidian 1.14+ và core plugin Bases đang bật (`obsidian-tasks env` sẽ báo) |
| *My tasks* trống, hoặc `obsidian-tasks env` báo chưa đặt tên | Chạy `obsidian-tasks init --user <tên>` (task 👤 giao cho tên đó mới hiện ở *My tasks*) |
| Bảng `… · Summary` hiện cả dòng task hoặc có khoảng trống | Plugin `obsidian-tasks` đang tắt: Settings → Community plugins |
| Agent báo "is the user's own task" | Task không có tag `#agent`. Nếu đúng là muốn agent làm: `obsidian-tasks update ID --for agent` |
| Báo task bị agent khác claim | Phối hợp bằng handoff. Chỉ dùng `--force` khi claim đã cũ (`obsidian-tasks doctor` sẽ liệt kê) |
| Dữ liệu lạ sau khi sửa tay | `obsidian-tasks doctor`, rồi `obsidian-tasks doctor --fix` |
| Màu cột lệch | Đừng đổi thứ tự cột của board trong Obsidian. Muốn đưa base về bản gốc: xoá file `.base` đó rồi chạy `obsidian-tasks rebuild` |

## 11. Gỡ cài đặt

1. Xoá launcher `obsidian-tasks` và launcher tương thích `otask` đã cài trong `~/.local/bin` (Windows: gồm các file `.cmd`).
2. Xoá thư mục skill và file `~/.config/otask/config.yaml`.
3. Trong vault: tắt plugin `obsidian-tasks` rồi xoá `.obsidian/plugins/otask/`. Nếu muốn bỏ luôn dữ liệu task: xoá `Tasks/`.
