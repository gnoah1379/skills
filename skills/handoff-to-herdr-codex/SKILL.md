---
name: handoff-to-herdr-codex
description: "Bàn giao một việc cho agent Codex chạy trong terminal herdr-core (`hc`) cạnh pane hiện tại (mặc định gpt-6-luna, effort xhigh): viết handoff brief tự đứng được, khởi động Codex bằng script `launch.sh`, rồi luôn theo dõi bằng watcher chạy nền (`watch.sh`) để Claude được gọi lại khi Codex xong lượt, bị chặn, lỗi hoặc thoát — đọc kết quả, giao tiếp lượt tiếp theo khi Codex dừng giữa chừng, và báo người dùng. Dùng khi người dùng yêu cầu handoff/bàn giao/giao việc cho Codex qua Herdr, hoặc khi một quy trình orchestrator đã được người dùng duyệt cần giao bước cho Codex. Không dùng chỉ vì việc có thể chạy song song."
argument-hint: "[--name <agent>] [--model <model>] [--effort <low|medium|high|xhigh>] [--hidden] [--outlive] [--no-watch] <mô tả việc cần bàn giao>"
allowed-tools: Bash(hc:*), Bash(~/.claude/skills/handoff-to-herdr-codex/scripts/*), Bash(*/handoff-to-herdr-codex/scripts/*), Bash(herdr-app ls:*), Bash(herdr-app status:*), Bash(test:*), Bash(mkdir:*), Bash(date:*), Read, Write
---

# Handoff sang Codex qua herdr-core (`hc`)

Đầu vào của người dùng: `$ARGUMENTS`

Skill dùng **herdr-core** (`hc`), không dùng CLI `herdr` cũ và không load skill `herdr`. Mọi thao tác đi qua script trong `scripts/` của skill này (gọi là `$S` bên dưới, tức `~/.claude/skills/handoff-to-herdr-codex/scripts`). Script cần `hc` và `jq`. Khi script báo lỗi cú pháp `hc`, đọc `hc --skill` / `hc <command> --help` rồi sửa script, không đoán.

## Vì sao phải có watcher

Claude Code chỉ được gọi lại khi người dùng nhắn hoặc khi một **lệnh Bash chạy nền kết thúc**. Note `<hc>` mà `hc` gõ vào ô nhập của Claude không gọi Claude dậy; nó còn dính vào tin nhắn người dùng đang gõ. Vì vậy:

- `launch.sh` khởi động Codex với `--no-notify`, tức là `hc` không gõ note vào prompt nữa.
- Sau mỗi lần giao việc, **luôn** chạy `$S/watch.sh` bằng Bash với `run_in_background: true`. Script chờ theo sự kiện (`hc wait` / `hc events`, không sleep/poll) và kết thúc khi Codex cần chú ý. Lúc nó kết thúc, Claude được gọi lại.
- Bỏ watcher chỉ khi người dùng truyền `--no-watch`.

## 1. Tách tham số

Từ `$ARGUMENTS`, tách các flag sau (thứ tự bất kỳ); phần còn lại là mô tả việc:

| Flag | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `--name <agent>` | `codex-<slug-ngắn-của-task>` | Tên terminal, 1–32 ký tự `a-z 0-9 - _`, duy nhất trong `hc ls` |
| `--model <model>` | `gpt-6-luna` | Model Codex (agent review dùng `gpt-6-astra`, effort `high`) |
| `--effort <level>` | `xhigh` | `model_reasoning_effort` của Codex |
| `--hidden` | tắt | Không hiện pane trong cửa sổ Herdr |
| `--outlive` | tắt | Codex sống tiếp khi terminal của Claude kết thúc. Chỉ bật khi người dùng yêu cầu |
| `--no-watch` | tắt | Không chạy watcher; người dùng tự báo khi Codex xong |

`--wait` của phiên bản cũ được hiểu là hành vi mặc định (watcher nền), không cần xử lý riêng. Nếu mô tả việc rỗng thì lấy việc đang làm dở/được bàn đến gần nhất trong hội thoại. Nếu hội thoại cũng không đủ rõ thì hỏi người dùng một câu rồi dừng.

## 2. Kiểm tra môi trường

```bash
$S/preflight.sh codex-<slug>
```

Kết quả là JSON `{self, name, space, tab}`. `name` là tên còn trống (tự thêm `-2`, `-3`… nếu trùng). Script fail (không có `HC_TERMINAL_ID`, server không chạy) → báo "không chạy trong terminal herdr-core" và dừng. Không tự `hc server start/stop/restart`.

`hc templates`: hiện chưa có template Codex. Nếu sau này có template phù hợp thì cân nhắc dùng, nhưng vẫn phải chạy watcher ở bước 5.

## 3. Viết handoff brief

Codex không thấy hội thoại này, nên brief phải tự đứng được. Ghi file Markdown tại `<scratchpad-dir>/herdr-handoff/<agent-name>-<YYYYmmdd-HHMMSS>.md` (dùng scratchpad directory của phiên; không có thì `${TMPDIR:-/tmp}/herdr-handoff/`). Không ghi brief vào repo.

Nội dung brief (tiếng Việt, ngắn gọn, chỉ những gì Codex cần):

- **Mục tiêu**: việc cần làm và tiêu chí hoàn thành có thể kiểm chứng.
- **Bối cảnh**: những gì đã biết/đã quyết trong hội thoại — file, symbol, branch, quyết định của người dùng, giả thuyết đã loại trừ. Dẫn đường dẫn tuyệt đối hoặc `path:line`, không chép dài nội dung file.
- **Phạm vi**: được sửa gì, không được đụng gì (submodule nào, file nào). Nhấn mạnh rule dự án quan trọng cho việc này (Codex tự đọc `AGENTS.md`), ví dụ comment code tiếng Anh, không đặt tên file/test/type theo mã ticket/bước plan.
- **Verification**: lệnh build/test/lint cần chạy trước khi báo xong.
- **Ràng buộc**: không commit/push, không merge/checkout branch khác trừ khi brief nói rõ; không tự khởi động agent khác.
- **Làm liền một mạch**: làm hết mọi bước trong một lượt, không dừng giữa chừng để xin xác nhận những gì brief đã quyết. Chỉ dừng khi gặp quyết định thực sự thuộc về người dùng; khi đó câu cuối của lượt phải là câu hỏi, bắt đầu bằng `CẦN QUYẾT ĐỊNH:`.
- **Báo cáo**: khi xong, kết thúc lượt bằng câu trả lời ngắn, dòng đầu là `HOÀN THÀNH` hoặc `CHƯA XONG: <lý do>`, kèm việc đã làm, file đã đổi, kết quả verification, việc còn lại/rủi ro. Báo cáo dài thì ghi ra file trong `/tmp` và nêu đường dẫn. **Không** yêu cầu Codex chạy `hc send`, vì sandbox của Codex chặn `hc`.

## 4. Khởi động Codex

```bash
$S/launch.sh --name <agent-name> --brief <đường-dẫn-brief> --model <model> --effort <effort> --cwd "$PWD" [--hidden] [--outlive]
```

Script làm các việc sau:

- Chạy `hc run --bg --no-notify` với `codex --no-daemon` (bắt buộc; thiếu thì lệnh của Codex chạy ngoài `hc`).
- Đưa prompt "đọc brief" vào ngay đối số đầu, nên không cần `hc send` vào agent đang boot.
- Gắn label `herdr.space`/`herdr.tab` của terminal mình để pane hiện trong tab hiện tại (trừ khi `--hidden`), cùng label `handoff.brief`, `handoff.model`, `handoff.effort`, `handoff.seen=0`.
- Chờ tới khi Codex thật sự vào lượt đầu (`working` hoặc `turn ≥ 1`).

Kết quả theo exit code:

| Exit | Ý nghĩa | Việc của Claude |
| --- | --- | --- |
| 0 | JSON `{"event":"started",…}` | Sang bước 5 |
| 9 | `blocked` (ví dụ hộp thoại trust thư mục hay xin quyền), màn hình được in ra | Mô tả hộp thoại cho người dùng và hỏi trước khi trả lời bằng `hc keys <agent> …`. Không tự approve, không `hc send --force`. Trả lời xong thì sang bước 5 |
| 4 | Sau thời gian boot vẫn chưa vào lượt | Đọc màn hình đã in, xử lý nguyên nhân rồi mới `hc send <agent> "<prompt>"`, sau đó sang bước 5 |
| 5 | Codex thoát lúc boot | Báo lỗi nguyên văn, không chạy lại mù quáng |
| 1 | Lỗi khác, ví dụ tên đã có terminal live | Đọc lỗi và sửa đúng nguyên nhân |

`HANDOFF_CODEX_BIN=<đường dẫn tuyệt đối>` thay executable `codex`, dùng khi test script. `hc` không dùng `PATH` của người gọi.

## 5. Vòng theo dõi (mặc định, bắt buộc trừ khi `--no-watch`)

Chạy watcher **bằng Bash với `run_in_background: true`**, rồi kết thúc lượt hoặc làm việc khác. Không chạy foreground, không sleep, không tự đọc file output trước khi được thông báo.

```bash
$S/watch.sh <agent-name>                       # chờ lượt tiếp theo của Codex kết thúc
$S/watch.sh <agent-name> --send-file <file>    # gửi lượt tiếp theo rồi chờ kết quả lượt đó
```

- Watcher nhớ lượt đã báo trong label `handoff.seen`, nên chạy lại không báo trùng.
- Tùy chọn: `--checkin-minutes M` (mặc định 60), `--lines L` (số dòng màn hình in kèm, mặc định 80), `--since-turn N`.
- Nội dung follow-up luôn ghi ra file trong scratchpad rồi truyền `--send-file`, để tránh lỗi quote. `--send` chỉ dùng cho câu rất ngắn.

Khi được thông báo watcher kết thúc, đọc output của nó (dòng JSON đầu + màn hình). Cần thêm ngữ cảnh thì chạy `$S/status.sh <agent-name> --lines 200 --git` (màn hình dài hơn + file đã đổi trong cwd và submodule). Sau đó xử lý theo `event`:

| `event` (exit) | Ý nghĩa | Việc của Claude |
| --- | --- | --- |
| `turn-done` (0) | Codex vừa xong một lượt | Đọc báo cáo **trên màn hình thật**. `HOÀN THÀNH` → sang bước 6. Codex dừng giữa chừng mà việc còn lại đã có trong brief ("tôi sẽ tiếp tục…", hỏi xác nhận điều brief đã quyết, hết lượt khi còn bước) → ghi follow-up nêu rõ việc còn lại, chạy `watch.sh --send-file` nền. `CẦN QUYẾT ĐỊNH:` mà câu hỏi thuộc về người dùng → hỏi người dùng, có câu trả lời thì gửi bằng `--send-file` |
| `blocked` (9) | Hộp thoại cần người | Mô tả hộp thoại, hỏi người dùng. Trả lời bằng `hc keys`, rồi chạy lại `watch.sh` nền |
| `error` (10) | Codex báo lỗi | Đọc lý do. Lỗi tạm thời (stream/network/rate limit ngắn) → `--send-file` "tiếp tục đúng việc đang dở theo brief". Lỗi khác (quota, model không tồn tại, hết context) → báo người dùng |
| `exited` (11) | Chương trình Codex đã thoát | Đọc màn hình cuối, báo người dùng, đề xuất khởi động lại với brief cũ cộng ghi chú tiến độ (terminal mới) |
| `checkin` (12) | Vẫn `working` sau thời gian check-in | Liếc màn hình. Có tiến triển → chạy lại `watch.sh` nền và báo người dùng một dòng. Có vẻ treo → báo người dùng, đề xuất `hc interrupt` |
| `idle` (14) | Không có lượt nào đang chạy và không có kết quả mới | Không có gì để chờ. Muốn giao tiếp thì dùng `--send-file` |
| `send-failed` (13) | Gửi xong 45 giây mà không có lượt mới | Đọc màn hình trước, **không** gửi lại mù quáng, vì tin có thể đã tới |
| `not-found` (3) | Terminal không tồn tại | Báo người dùng |

Giới hạn tự gửi lại: tối đa 3 follow-up tự động liên tiếp mà không có tiến triển mới (cùng lý do dừng, không có file/verification mới). Quá giới hạn thì dừng và hỏi người dùng. Follow-up chỉ nhắc lại việc đã có trong brief hoặc quyết định người dùng đã đưa ra. Không tự thêm phạm vi, không tự trả lời câu hỏi thuộc về người dùng.

Nếu Claude bị khởi động lại (`claude --resume`, đóng/mở phiên) thì watcher nền mất, nhưng Codex vẫn chạy vì terminal cha là shell `hc`. Khi tiếp tục phiên, chạy `$S/status.sh <agent-name>` rồi chạy lại `$S/watch.sh <agent-name>` nền.

## 6. Kết thúc việc

- Tóm tắt kết quả từ màn hình/file báo cáo thật, không suy kết quả từ kỳ vọng. Khi brief có verification thì tự kiểm lại phần quan trọng (diff, chạy test) trước khi báo xong, như một reviewer.
- Không kill/rm terminal Codex khi người dùng chưa chấp nhận kết quả hoặc chưa yêu cầu. Khi dọn: `$S/cleanup.sh <agent-name>`. Script chỉ dọn terminal mà mình là cha.

## 7. Báo lại người dùng

Ngắn gọn bằng tiếng Việt:

- Tên/địa chỉ terminal (ví dụ `codex-x` / `t7`), model/effort, đường dẫn brief, hiện trong cửa sổ hay chạy nền.
- Trạng thái hiện tại (đã nhận việc và watcher đang chạy / đã xong + tóm tắt kết quả / đang chờ người dùng quyết định).
- Lệnh theo dõi tay nếu cần: `hc attach <agent>` (Ctrl+\ để thoát), `$S/status.sh <agent> --git`, `hc interrupt <agent>`.

## Script

| Script | Việc |
| --- | --- |
| `preflight.sh [name]` | Kiểm tra môi trường, trả về tên còn trống + label space/tab |
| `launch.sh` | Khởi động Codex (`--no-notify`, label handoff), chờ vào lượt đầu |
| `watch.sh <name> [--send-file F]` | Chạy nền: (gửi follow-up rồi) chờ tới khi Codex cần chú ý, in event + màn hình |
| `status.sh <name> [--git]` | Ảnh chụp trạng thái, màn hình, file đã đổi |
| `cleanup.sh <name>` | Kill + rm terminal do mình tạo |
| `lib.sh` | Hàm dùng chung (source, không chạy) |
