---
name: generate-handoff-converstation
description: Tạo bản bàn giao từ toàn bộ ngữ cảnh hội thoại khả dụng để một AI Agent khác tiếp tục công việc hiện tại. Dùng khi người dùng yêu cầu handoff, bàn giao, chuyển ngữ cảnh, tạo checkpoint, tóm tắt phiên làm việc để tiếp tục ở agent hoặc cuộc hội thoại khác, hay lập báo cáo mục tiêu và tiến độ có bước tiếp theo. Không dùng cho bản tóm tắt nội dung thông thường không nhằm tiếp tục thực thi công việc.
---

# Generate Handoff Conversation

Tạo một snapshot bàn giao trung thực, tự đủ ngữ cảnh và có thể hành động ngay. Agent nhận bàn giao phải hiểu công việc
đang hướng tới điều gì, điều gì đã thực sự xảy ra, quyết định nào đang có hiệu lực và hành động tiếp theo là gì mà không
cần đọc lại cuộc hội thoại nguồn.

## Hiểu Yêu Cầu Bàn Giao

- Đọc toàn bộ ngữ cảnh hội thoại hiện có, gồm cả bản tóm tắt do hệ thống tạo khi lịch sử đã được rút gọn.
- Trích xuất các chỉ dẫn bổ sung của người dùng về phạm vi, đối tượng nhận, ngôn ngữ, độ chi tiết, cấu trúc, định dạng,
  đường dẫn đầu ra, nội dung cần nhấn mạnh hoặc nội dung phải loại trừ. Làm theo các chỉ dẫn đó trong giới hạn được phép.
- Ưu tiên yêu cầu cụ thể và mới hơn khi các phát biểu của người dùng thay đổi theo thời gian. Ghi lại thay đổi quan trọng
  nếu agent tiếp theo cần biết vì sao hướng thực hiện hiện tại khác kế hoạch ban đầu.
- Không hỏi lại khi có thể suy ra an toàn từ hội thoại. Chỉ hỏi khi thiếu thông tin sẽ tạo ra hai bản bàn giao khác nhau
  đáng kể và không có giả định hợp lý nào.
- Khi một phần lịch sử không còn khả dụng, chỉ tổng hợp từ nội dung còn thấy hoặc bản tóm tắt hiện có và nêu giới hạn
  này. Không tuyên bố đã đọc nội dung không còn trong ngữ cảnh.

## Thu Thập Và Đối Chiếu Trạng Thái

Lấy bằng chứng trước hết từ hội thoại, kết quả công cụ và artifact đã được nhắc tới. Với công việc có workspace, source
code hoặc file, thực hiện các kiểm tra chỉ đọc ngắn gọn khi chúng giúp xác nhận trạng thái hiện tại, chẳng hạn thư mục
làm việc, repository hoặc submodule, branch, trạng thái Git, file liên quan và kết quả test gần nhất. Không sửa code,
artifact, ticket, Git hay hệ thống bên ngoài chỉ để tạo bàn giao.

Khi tổng hợp:

- Phân biệt rõ `Đã xác minh`, `Suy luận` và `Chưa xác minh` đối với thông tin có ảnh hưởng đến bước tiếp theo.
- Dùng các trạng thái tiến độ nhất quán: `Hoàn thành`, `Đang thực hiện`, `Chờ thực hiện`, `Bị chặn`, `Đã hủy` hoặc
  `Ngoài phạm vi`.
- Chỉ đánh dấu hoàn thành khi hội thoại hoặc bằng chứng hiện tại chứng minh kết quả; một kế hoạch, ý định hay thay đổi
  chưa kiểm tra không phải là hoàn thành.
- Tách quyết định đã chốt khỏi đề xuất của agent, giả định tạm thời và câu hỏi còn mở. Ghi người hoặc nguồn quyết định
  khi có ý nghĩa.
- Ghi lại lần thử thất bại hoặc hướng đã bỏ chỉ khi chúng ảnh hưởng đến cách tiếp tục hoặc giúp tránh lặp lại công việc.
- Nếu working tree có thay đổi, phân biệt thay đổi do phiên hiện tại tạo với thay đổi có sẵn hoặc không rõ nguồn gốc.
  Không tự nhận quyền sở hữu cho file không xác định được.
- Ghi chính xác command và kết quả verification đã chạy. Nếu chưa chạy hoặc kết quả đã lỗi thời, nói rõ thay vì suy
  đoán `PASS`.
- Không đưa secret, token, credential, dữ liệu cá nhân không cần thiết, nội dung hệ thống riêng tư hoặc chuỗi suy luận
  nội bộ vào bàn giao. Chỉ nêu kết luận, lý do có thể chia sẻ và bằng chứng hữu ích.

## Chọn Hình Thức Đầu Ra

- Làm theo định dạng và đường dẫn người dùng chỉ định.
- Nếu người dùng yêu cầu tạo hoặc lưu một file nhưng không cho tên file, tạo Markdown trong workspace ghi được hiện
  tại với tên `handoff-YYYYMMDD-HHmmss.md`. Không ghi đè file có sẵn; thêm hậu tố nếu cần.
- Nếu người dùng chỉ yêu cầu một bản handoff hoặc tóm tắt mà không yêu cầu file, trả Markdown trực tiếp trong phản hồi.
- Nếu môi trường không có filesystem ghi được, trả nội dung trực tiếp và nói rõ chưa tạo file.
- Dùng ngôn ngữ người dùng yêu cầu; nếu không có chỉ dẫn, dùng ngôn ngữ chính của cuộc hội thoại.
- Điều chỉnh độ dài theo yêu cầu, nhưng ưu tiên đủ thông tin để tiếp tục hơn là kể lại toàn bộ diễn biến theo thời gian.

## Cấu Trúc Mặc Định

Có thể đổi tên, gộp hoặc sắp xếp section theo chỉ dẫn của người dùng, nhưng giữ đủ các ý nghĩa cốt lõi dưới đây.
Không tạo section rỗng; ghi `Không có` hoặc `Chưa xác định` khi sự vắng mặt đó là thông tin quan trọng.

```markdown
# Bản bàn giao: [mục tiêu ngắn gọn]

- Cập nhật: [thời điểm tuyệt đối và timezone nếu biết]
- Trạng thái tổng thể: [Hoàn thành/Đang thực hiện/Bị chặn/...]
- Phạm vi ngữ cảnh: [toàn bộ hội thoại khả dụng hoặc giới hạn đã biết]
- Workspace/Repository/Branch: [nếu liên quan]

## 1. Mục tiêu và tiêu chí hoàn tất

[Kết quả người dùng thực sự muốn đạt được, phạm vi trong/ngoài và điều kiện để coi là xong.]

## 2. Bối cảnh cần biết

[Thông tin domain, hệ thống, file, artifact, actor và tiền đề tối thiểu để hiểu công việc.]

## 3. Chỉ dẫn và ưu tiên của người dùng

[Các yêu cầu đang có hiệu lực, ưu tiên, điều cấm, lựa chọn định dạng và thay đổi chỉ dẫn quan trọng.]

## 4. Tiến độ hiện tại

| Hạng mục | Trạng thái | Bằng chứng/Kết quả | Việc còn lại |
| --- | --- | --- | --- |
| ... | ... | ... | ... |

## 5. Thay đổi và đầu ra đã tạo

| File/Artifact/Tài nguyên | Thay đổi | Trạng thái | Ghi chú |
| --- | --- | --- | --- |
| ... | ... | ... | ... |

## 6. Quyết định và lý do

| Quyết định | Lý do có thể chia sẻ | Nguồn/Người chốt | Ảnh hưởng |
| --- | --- | --- | --- |
| ... | ... | ... | ... |

## 7. Xác minh đã thực hiện

| Kiểm tra/Command | Kết quả | Bằng chứng | Còn thiếu |
| --- | --- | --- | --- |
| ... | ... | ... | ... |

## 8. Hạn chế, rủi ro, blocker và câu hỏi mở

| Loại | Chi tiết | Ảnh hưởng | Điều kiện xử lý/Owner |
| --- | --- | --- | --- |
| ... | ... | ... | ... |

## 9. Các bước tiếp theo

1. [Hành động đầu tiên cụ thể, gồm file/command/đầu vào khi biết.]
2. [Các hành động tiếp theo theo thứ tự phụ thuộc.]

## 10. Lệnh tiếp tục cho Agent nhận bàn giao

> [Một prompt ngắn yêu cầu tiếp tục từ trạng thái hiện tại, giữ nguyên phạm vi và chỉ dẫn, không làm lại phần đã xác
> minh hoàn thành, đồng thời nêu hành động đầu tiên.]
```

## Tiêu Chí Chất Lượng

Trước khi bàn giao, tự kiểm tra rằng:

- Nội dung tự đủ nghĩa, không dùng các tham chiếu mơ hồ như “như ở trên” hoặc phụ thuộc vào việc đọc lại chat nguồn.
- Mục tiêu, tiêu chí hoàn tất, chỉ dẫn hiện hành, trạng thái và bước đầu tiên đều rõ.
- Path, tên file, symbol, ID, branch, command và mốc thời gian quan trọng được ghi chính xác khi đã biết.
- Không trộn lẫn việc đã làm, việc dự kiến làm và việc chưa xác minh.
- Blocker có điều kiện gỡ chặn; câu hỏi mở có owner hoặc người cần trả lời nếu xác định được.
- Các bước tiếp theo theo đúng dependency, đủ cụ thể để agent khác bắt đầu ngay và không mở rộng quyền thực hiện.
- Nếu mục tiêu đã hoàn thành, nói rõ không còn việc bắt buộc; chỉ ghi follow-up là tùy chọn khi đúng như vậy.
- Mọi chỉ dẫn tùy biến của người dùng đã được phản ánh trong tài liệu hoặc được nêu rõ là không thể thực hiện cùng lý do.
