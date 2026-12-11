# obsidian-tasks: tracker task kiểu Jira cho AI agent, chạy trên Obsidian

Skill cho Claude Code (và mọi agent chạy được lệnh shell) dùng để tạo task, nhận việc, ghi tiến độ và **bàn giao (handoff) việc giữa các phiên hoặc agent**. Toàn bộ dữ liệu là file markdown trong vault Obsidian của bạn: agent làm việc qua CLI `otask`, còn bạn theo dõi bằng dashboard, kanban có màu, Bases và trang thống kê ngay trong Obsidian.

- **Agent không tự sửa markdown.** Mọi thao tác đi qua `otask`; script lo cấp ID, khoá file khi nhiều agent chạy song song, ghi log, và dựng lại mọi trang index sau mỗi thay đổi.
- **Task note là nguồn dữ liệu gốc.** Dashboard, trang project/label/agent, Base và Stats đều được sinh lại từ các task note.
- **Bạn sửa trong Obsidian cũng được.** Kéo thẻ kanban hoặc đổi property: lần chạy `otask` kế tiếp sẽ ghi nhận thay đổi, bổ sung thời điểm bắt đầu/hoàn thành và ghi log.

---

## 1. Yêu cầu

| | |
|---|---|
| Hệ điều hành | Windows 10/11, macOS, Linux |
| [uv](https://docs.astral.sh/uv/) | Quản lý Python và dependency. Không cần tự cài Python hay pip: uv tự tải Python 3.9+ và PyYAML vào một môi trường riêng của script |
| Obsidian | **1.14+** (kanban của Bases), core plugin **Bases** đang bật. Không cần plugin cộng đồng nào |
| Claude Code | Không bắt buộc. Không có Claude Code thì vẫn dùng CLI `otask` trực tiếp được |

## 2. Cài đặt

### 2.1 Đặt skill vào đúng chỗ

Copy (hoặc `git clone`) cả thư mục `obsidian-tasks` vào thư mục skills global của Claude Code:

| OS | Đường dẫn |
|---|---|
| macOS / Linux | `~/.claude/skills/obsidian-tasks/` |
| Windows | `%USERPROFILE%\.claude\skills\obsidian-tasks\` |

Thư mục cần có: `SKILL.md`, `README.md`, `scripts/otask`, `scripts/otask.lock`, `scripts/setup.py`, `scripts/otask-kanban.css`.

### 2.2 Cách nhanh nhất: nhờ Claude

Mở Claude Code và gõ:

```
/obsidian-tasks setup
```

Claude sẽ tìm các vault trên máy, hỏi bạn chọn vault nào, tên bạn là gì, rồi chạy bộ cài và báo kết quả.

### 2.3 Tự chạy bộ cài

**Bước 0: cài uv** (nếu `uv --version` chưa chạy được):

| OS | Lệnh |
|---|---|
| macOS | `brew install uv` hoặc `curl -LsSf https://astral.sh/uv/install.sh \| sh` |
| Linux | `curl -LsSf https://astral.sh/uv/install.sh \| sh` (hoặc qua package manager / `pipx install uv`) |
| Windows | `winget install astral-sh.uv` hoặc `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 \| iex"` |

Sau đó mở terminal mới. Bộ cài chạy giống nhau trên mọi OS.

macOS / Linux:

```bash
cd ~/.claude/skills/obsidian-tasks/scripts
uv run setup.py --list-vaults                       # xem các vault Obsidian tìm thấy
uv run setup.py --vault ~/Notes --user hoang         # cài và khởi tạo
```

Windows (PowerShell):

```powershell
cd $env:USERPROFILE\.claude\skills\obsidian-tasks\scripts
uv run setup.py --list-vaults
uv run setup.py --vault "C:\Users\me\Documents\Notes" --user hoang --add-to-path
```

Tuỳ chọn của `setup.py`:

| Tuỳ chọn | Ý nghĩa |
|---|---|
| `--vault PATH` | Vault Obsidian. Bỏ trống thì tự chọn nếu máy chỉ có một vault |
| `--root NAME` | Thư mục chứa task trong vault, mặc định `Agent Tasks` (tách khỏi task cá nhân của bạn) |
| `--user NAME` | Tên của bạn, dùng để ghi log khi bạn sửa trong Obsidian |
| `--agent NAME` | Tên agent mặc định khi gọi CLI trên máy này (mặc định `claude`) |
| `--add-to-path` | Windows: thêm `%USERPROFILE%\.local\bin` vào PATH của user |
| `--bin DIR` | Đặt lệnh `otask` ở thư mục khác (mặc định `~/.local/bin`) |
| `--force-link` | Ghi đè một lệnh `otask` khác đã có sẵn |

Bộ cài làm 5 bước:
1. Kiểm tra uv.
2. Cho uv dựng môi trường của `otask` (Python + PyYAML, phiên bản ghim theo `otask.lock`).
3. Tạo lệnh `otask`: symlink trên macOS/Linux (shebang `uv run --script`); `otask.cmd` cho cmd/PowerShell cộng shim `otask` cho Git Bash trên Windows, cả hai đều gọi `uv run --script`.
4. Tạo thư mục `Agent Tasks/` trong vault, chép và bật CSS snippet `otask-kanban`, khai báo kiểu cho các property.
5. Chạy `otask env` để kiểm tra lại.

Chạy lại lúc nào cũng an toàn: không xoá task nào.

> Nếu `otask` chưa có trong PATH, bạn luôn gọi trực tiếp được: `uv run --script ~/.claude/skills/obsidian-tasks/scripts/otask <lệnh>` (Windows: `uv run --script %USERPROFILE%\.claude\skills\obsidian-tasks\scripts\otask <lệnh>`).

### 2.4 Kiểm tra

```bash
otask env       # uv, Python (môi trường uv), PyYAML, PATH, config, vault, Bases, CSS, phiên bản Obsidian
otask vaults    # các vault tìm thấy trên máy
```

Cấu hình lưu ở `~/.config/otask/config.yaml` (trên Windows: `%USERPROFILE%\.config\otask\config.yaml`):

```yaml
vault: /home/me/Notes
root: Agent Tasks
agent: claude          # tên agent mặc định cho CLI
user: hoang            # tên ghi log khi bạn sửa trong Obsidian
strict_labels: true    # từ chối label chưa đăng ký (tránh mỗi agent đặt tên một kiểu)
```

Có thể ghi đè bằng biến môi trường: `OTASK_VAULT`, `OTASK_ROOT`, `OTASK_AGENT`, `OTASK_USER`, `OTASK_PROJECT`, `OTASK_CONFIG`.

## 3. Bắt đầu trong 2 phút

```bash
otask project add WEB "Website revamp" -d "Trang marketing mới" --repo ~/code/web
otask label add area/frontend -d "UI"
otask label add area/backend  -d "API, DB"

cd ~/code/web && otask project link WEB     # từ giờ chạy lệnh trong repo này sẽ mặc định -p WEB

otask add "Trang landing" -t feature -P P1 -l area/frontend --ac "Responsive" --ac "Lighthouse > 90"
otask add "API đăng ký" -l area/backend --due +3d
otask brief
```

Rồi mở Obsidian và vào `Agent Tasks/Dashboard`.

## 4. Quy trình làm việc của agent

Tóm tắt cho agent (chi tiết trong `SKILL.md`):

| Thời điểm | Lệnh |
|---|---|
| Đầu phiên | `otask brief`: handoff gửi cho mình, việc đang dở, việc tiếp theo, việc chờ review hoặc bị chặn, việc agent khác đang làm |
| Nhận việc | `otask next --claim` (tự chọn) hoặc `otask start WEB-3` |
| Trong lúc làm | `otask log WEB-3 "đã xong phần X"` · `otask check WEB-3 1` · `otask add ...` cho việc phát sinh |
| Xong | `otask done WEB-3 -m "kết quả, cách kiểm chứng" --check-all` hoặc `otask move WEB-3 --to review` |
| Hết phiên, chưa xong | `otask handoff WEB-3 --to codex --summary "..." --next "..." --blocker "..." --files a.py,b.md` |
| Bị chặn | `otask move WEB-3 --to blocked -m "lý do"` |

**Nhiều agent cùng lúc:**
- Mỗi agent dùng một tên riêng, qua `--as <tên>` hoặc `OTASK_AGENT=<tên>`.
- `start`/`claim` sẽ từ chối task đang được agent khác giữ (có hoạt động trong 24h gần nhất).
- Handoff gửi cho `--to <tên>` sẽ xuất hiện trong `otask brief` của người nhận; bỏ `--to` thì bất kỳ agent nào cũng nhận được.

**Dùng với Codex hoặc agent khác:** thêm đoạn sau vào `AGENTS.md` (hoặc file hướng dẫn tương đương):

```markdown
## Task tracking
Dùng CLI `otask` với `OTASK_AGENT=codex` cho mọi việc liên quan tới task.
Đầu phiên: `otask brief`. Nhận việc: `otask next --claim`. Ghi tiến độ: `otask log ID "..."`.
Kết thúc: `otask done ID -m "..."`, hoặc `otask handoff ID --to claude --summary ... --next ...`.
Không sửa trực tiếp file trong thư mục "Agent Tasks" của vault.
```

## 5. Tra cứu lệnh

| Nhóm | Lệnh |
|---|---|
| Cài đặt | `otask init` · `otask env` · `otask vaults` |
| Project | `project add KEY "Tên" [-d mô tả] [--repo path]` · `project list` · `project show [KEY]` · `project set KEY --status paused` · `project link KEY` |
| Label | `label add area/backend -d "..."` · `label list` · `label rename cũ mới` · `label rm x` |
| Tạo | `add "Tiêu đề" -p KEY -t feature -P P1 -l a,b -a me --due +3d --ac "..." -d @desc.md --parent KEY-1 --dep KEY-2` |
| Xem | `ls [-p KEY] [-s todo,review] [-l label] [-a me\|none\|tên] [-P P0] [-t bug] [--all] [--sort updated]` · `show ID…` · `search "từ"` |
| Sửa | `update ID --title … -P … -s … -a … --due … --parent … --add-label … --rm-label … --add-dep … --rm-dep … -d @file --add-ac "…"` |
| Trạng thái | `move ID… --to review -m "…"` · `start ID` · `claim ID` · `release ID` · `done ID… [-m] [--check-all]` · `cancel ID -m "…"` |
| Ghi chép | `log ID "một dòng"` · `note ID @file.md` · `check ID [1,3] [--all] [--uncheck]` |
| Bàn giao | `handoff ID --to AGENT --summary "…" --next "…" --blocker "…" --files a,b --context @notes.md` |
| Điều phối | `brief [-p KEY]` · `next [-p KEY] [--claim]` · `agents` |
| Thống kê | `stats [-p KEY] [--json]` |
| Bảo trì | `doctor [--fix]` · `archive --days 30` · `rebuild` · `path [ID]` |

Mọi lệnh đều nhận `--as <agent>` và `--json`. Với `-d`, `-m`, `--context` và nội dung của `log`/`note`: `-` đọc từ stdin, `@file` đọc từ file.

**Giá trị hợp lệ:**
- **status**: `backlog` `todo` `in-progress` `review` `blocked` `done` `cancelled` (nhận cả alias như `wip`, `doing`, `closed`).
- **priority**: `P0` critical · `P1` high · `P2` medium (mặc định) · `P3` low.
- **type**: `task` `feature` `bug` `chore` `research` `docs` `epic`.
- **due**: `YYYY-MM-DD`, `today`, `tomorrow`, `+3d`, `+2w`, hoặc `none` để xoá.

## 6. Trong Obsidian có gì

```
Agent Tasks/
  Dashboard.md                 trang chủ: project, cần chú ý, đang làm/review/sắp tới theo project, agent, label, hoạt động
  Projects/Projects.md         index project
  Projects/KEY/KEY.md          trang project: tiến độ, epic, kanban nhúng, bảng task, hoạt động
                               (ghi chú bạn viết bên dưới khối tự sinh được giữ nguyên)
  Projects/KEY/KEY Stats.md    thống kê riêng của project
  Projects/KEY/KEY.base        Base của project (Agent Kanban và các view bảng)
  Projects/KEY/Tasks/KEY-n.md  task: nguồn dữ liệu gốc
  Projects/KEY/Archive/        task đã đóng lâu (otask archive)
  Labels/Labels.md, Labels/<label>.md
  Agents/Agents.md, Agents/<agent>.md   inbox handoff, việc đang làm, đã xong, hoạt động
  Views/Tasks.base             Base toàn cục: Agent Kanban, "KEY · Agent Kanban" cho từng project, các view nhóm theo project
  Views/Stats.md               so sánh giữa các project và thống kê gộp
```

**Kanban ("Agent Kanban"):**
- **Màu cột theo status:** backlog xám, todo xanh dương, in-progress cam, review tím, blocked đỏ, done xanh lá.
- **Màu thẻ theo priority:** sọc trái và badge (P0 đỏ, P1 cam, P2 xanh, P3 xám).
- **Đánh dấu thêm:** task quá hạn có viền đỏ, task đang chờ handoff có vạch tím ở đáy thẻ. Cột Done chỉ giữ task xong trong 14 ngày.
- **Kéo thẻ sang cột khác là đổi status.**

**Các view của Base:** Open (nhóm theo project hoặc theo status), In progress, Review, Blocked, Handoffs, Overdue, By assignee, By type, Done, Cards, All.

**Stats:**
- Biểu đồ tròn theo status, cùng bảng màu với kanban.
- Task tạo và xong trong 14 ngày; burndown số task còn mở.
- Thời gian trung bình từ lúc bắt đầu đến lúc xong và từ lúc tạo đến lúc xong.
- Bảng theo priority, type, người làm, label; tiến độ từng epic.

**Bạn sửa trong Obsidian:** kéo thẻ hoặc đổi property thì lệnh `otask` kế tiếp sẽ ghi nhận. Muốn các trang index cập nhật ngay thì chạy `otask rebuild`.

**Không sửa tay:** các trang có ghi chú *Generated by otask*, và các file `.base`. Chúng bị ghi đè mỗi lần rebuild.

## 7. Cấu trúc một task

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
tags: [otask/task, label/area/backend]
---
# WEB-3 · API đăng ký

## Description
## Acceptance criteria      - [ ] … (otask check)
## Handoff                  ### thời gian · từ → đến  (summary, next steps, blockers, files)
## Notes                    ghi chú dài (otask note / done -m)
## Log                      - 2026-12-11 14:30 · claude · status todo → in-progress
```

## 8. Tuỳ biến

- **Màu kanban:** sửa `scripts/otask-kanban.css` trong skill (các biến `--ot-*` ở đầu file), rồi chạy `otask rebuild`; bản trong `.obsidian/snippets/` sẽ được cập nhật. Snippet chỉ áp dụng cho view có tên kết thúc bằng "Agent Kanban", nên các kanban khác của bạn không bị ảnh hưởng.
- **Đổi thư mục gốc:** di chuyển thư mục trong vault, sửa `root:` trong config, rồi chạy `otask rebuild`.
- **Cho phép tạo label tự do:** đặt `strict_labels: false` trong config.
- **Dependency:** khai báo ở đầu `scripts/otask` (khối `# /// script` theo PEP 723). Sau khi sửa, chạy `uv lock --script scripts/otask` để cập nhật `otask.lock`; nâng phiên bản bằng `uv lock --script scripts/otask --upgrade`.

## 9. Xử lý sự cố

| Triệu chứng | Cách xử lý |
|---|---|
| `otask: command not found` | Thêm `~/.local/bin` vào PATH (bộ cài có in hướng dẫn; Windows dùng `--add-to-path`), hoặc gọi `uv run --script …/scripts/otask` trực tiếp |
| `uv: command not found` | Cài uv (mục 2.3, bước 0) rồi mở terminal mới |
| `PyYAML is missing` | Bạn đang chạy `otask` bằng `python` trần. Hãy chạy qua `uv run --script …/otask` hoặc qua lệnh `otask` do bộ cài tạo |
| uv báo lỗi tải gói | Lần chạy đầu cần mạng để tải PyYAML (và Python nếu máy chưa có). Các lần sau dùng cache, chạy offline được |
| `no vault configured` | Chạy `setup.py --vault <đường dẫn>` hoặc `otask init --vault <đường dẫn>` |
| Kanban không có màu | Settings → Appearance → CSS snippets → bật `otask-kanban`; kiểm tra tên view kết thúc bằng "Agent Kanban" |
| Không thấy kanban hoặc Base | Cần Obsidian 1.14+ và core plugin Bases đang bật (`otask env` sẽ báo) |
| Báo task bị agent khác claim | Phối hợp bằng handoff. Chỉ dùng `--force` khi claim đã cũ (`otask doctor` sẽ liệt kê) |
| Dữ liệu lạ sau khi sửa tay | `otask doctor`, rồi `otask doctor --fix` |
| Màu cột lệch | Đừng đổi thứ tự cột trong Obsidian; `otask rebuild` sẽ đưa về đúng thứ tự |

## 10. Gỡ cài đặt

1. Xoá lệnh `otask`: `~/.local/bin/otask` (Windows: thêm cả `otask.cmd`).
2. Xoá thư mục skill và file `~/.config/otask/config.yaml`.
3. Nếu muốn bỏ luôn dữ liệu task: xoá `Agent Tasks/` và `.obsidian/snippets/otask-kanban.css` trong vault.
