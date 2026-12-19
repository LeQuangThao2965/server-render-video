# Kiểm tra dựng phim hành động

Mỗi lần chỉ làm một phần đã được giao. Mọi lệnh dưới đây chạy từ thư mục gốc. Cần Python có Pillow, FFmpeg và Node cùng các gói trong `remotion-studio`. Không cần mở lại plugin để chạy CLI. Một tiến trình MCP mới từ thư mục này cũng cung cấp `shorts_action_review` cho ba bước context, prepare và check.

## 1. Đọc bài học trước khi đề xuất cảnh

Đọc [INDEX](../shorts-memory/INDEX.md), sau đó chạy lệnh tương ứng với phần được giao.

```powershell
python review.py context vengeance-four-paths wrath
```

Đọc cả `findings`, `mistake`, `prevent`, `verify` và nguồn. Chuyển nội dung đó cho người vẽ, người dựng và người kiểm tra. `CONTEXT_ONLY` mới là bước nghiên cứu. Mỗi lần chạy đọc lại các khối `action-lesson` trong `shorts-memory/experiences/*.md`. Ghi chú thường vẫn là tài liệu tham khảo. Đưa một phát hiện vào vòng kiểm tra bằng bước 5.

[Danh sách phạm vi](../projects/_channel/action-review.json) nối slug với composition và khoảng frame bao gồm hai đầu. Đăng ký tập mới trước khi làm. Khai báo `rows` nếu dùng beat sheet nhiều hàng, `captionScope` nếu dùng captions.json và `props` khi duyệt thiết lập khác mặc định. Chỉ các bản demo có tên trong `exempt` được bỏ qua bước phát hành. Không đổi danh sách để né lỗi.

## 2. Xem nguồn, vẽ và đối chiếu

Tube Pulse và mô tả video giúp chọn chủ đề. Để khẳng định về chuyển động, dùng đoạn phim tham khảo cục bộ có mã video trong tên tệp hoặc tên thư mục. Lấy 3–12 frame theo thứ tự trong đoạn cắt. Ví dụ có thật trong kho này dùng 30 fps, bắt đầu ở giây 11 của [Varkyn](https://www.youtube.com/watch?v=O9dyrnjhzUQ).

```powershell
python review.py sample projects/contents-vault/references/_local_media/O9dyrnjhzUQ_11_13.mp4 12 18 24 36
```

Mở từng ảnh tại `inspect`. Ghi điều nhìn thấy ở từng mốc. Tách phần chưa biết và giả thuyết sẽ thử. Xem [biên bản bốn hình](../projects/vengeance-four-paths/review/wrath/observed-reference.json). Ảnh quảng bá, số view, tiêu đề và hình do AI vẽ không chứng minh chuyển động. Nếu chưa có video phù hợp, tiếp tục tìm nguồn. Chỉ dùng ảnh giải mã để nghiên cứu tại máy.

Vẽ board gốc, ghi mã panel và đánh dấu điểm đổi ý định, hướng nhìn, trục chuyển động, nhịp nén lực, tiếp xúc và phản ứng. Đi từ toàn cảnh đủ thấy đường đi đến chi tiết có lý do. Phân biệt đổi góc nhìn với lia máy, đổi tỷ lệ và rung. Nếu phải kéo máy ra xa, chuẩn bị nền đủ rộng trước khi tính giới hạn máy.

Tạo `projects/<slug>/review/<scope>/plan.json`. Đặt đường dẫn board theo thư mục tập, đường dẫn clip theo gốc kho. Kiểm tra tệp [environment_spec.json](../projects/vengeance-four-paths/blueprints/environment_spec.json) cùng ảnh thật, màu, đạo cụ, hướng sáng và mặt va chạm. Board phải khác ảnh nguồn.

| Trường | Cần ghi |
| --- | --- |
| `board` | Ảnh hoặc SVG đã kiểm tra trong `blueprints/` |
| `references` | Mảng đối tượng theo biên bản mẫu ở trên, mỗi mẫu gồm frame, sha256 và observed |
| `shots` | Danh sách phủ liên tục đúng frame đã đăng ký. Với từng hàng, khớp các điểm cắt trong beat_sheet.json |
| `apply` | Mỗi ID bài học có một đối tượng `{"frame":370,"change":"Nén vai trước khi chân đẩy thân đi"}`. Nếu không có nhịp đứng, giải thích dáng có chủ đích tại frame đã chọn |
| `captions` | Mặc định `[]`. Với mỗi câu cần `text`, `purpose` thuộc `dialogue`, `offscreen-context` hoặc `accessibility`, và `lostWithout` nêu điều khán giả sẽ mất khi tắt chữ |

Cấu trúc một shot dưới đây chỉ minh họa cách điền, không xác nhận cảnh đã dựng. `evidence` là số frame cục bộ đã quan sát. `frames` là mốc trong phim của mình.

```json
{
  "frames": [165, 206], "panel": "A1",
  "ref": "O9dyrnjhzUQ", "evidence": [12, 18],
  "framing": "wide", "maxShare": 0.45, "angle": "ngang tầm hông",
  "move": "máy đứng yên", "purpose": "thấy khoảng cách giữa hai người trước khi tăng tốc",
  "action": "người đuổi hạ trọng tâm và đạp chân sau"
}
```

`framing` dùng wide, medium, close hoặc insert. `maxShare` là chiều cao từ đỉnh vòng đầu đến mặt đất sau chiếu, chia chiều cao hữu dụng **của hàng đó**. Vengeance thử một toàn cảnh tối đa 45% mỗi phần. Đây là lựa chọn dựng có thể điều chỉnh theo hình và phản hồi. Cận cảnh có thể vượt 100%. Không quy số này cho Varkyn.

```powershell
python review.py prepare vengeance-four-paths wrath
```

Chỉ bắt đầu sửa mã cảnh nếu kết quả là `PREPARED`. Lệnh giải mã lại clip, so sánh mã băm, kiểm liên kết và tạo `prepared.json`. Không tạo hồi tố cho bản dựng cũ. Hãy xem lại các thay đổi nếu kế hoạch, nguồn, bảng hình, beat sheet hoặc bài học thay đổi.

## 3. Kiểm lại sau khi dựng

Chạy kiểm tra kỹ thuật của tập. Ví dụ cho Wrath hiện tại, hai lệnh đầu có thể đạt khi lệnh thứ ba vẫn báo dáng và máy chưa đạt.

```powershell
node remotion-studio/scripts/verify_vengeance_ep01.mjs
node remotion-studio/scripts/verify_wrath.mjs
node remotion-studio/scripts/audit_wrath.mjs --strict
python review.py check vengeance-four-paths wrath
```

Khi thiếu `qa.json`, lệnh cuối trả về `revision` của bản cần xem. Đặt `qa.json` cạnh plan sau khi xem thực sự. Không chép số đo từ board hoặc ghi đã xem khi chỉ mới đo.

- `revision` dùng đúng giá trị vừa nhận. `strip` là tên ảnh kiểm tra trong cùng thư mục, ghép hai dải 12 frame liên tiếp quanh chuyển hướng và tiếp xúc. Kiểm cả góc xa và vùng bị cắt. `playback` ghi quan sát khi phát Studio ở tốc độ 1×, không tiếng. Nếu chưa xem, giữ trạng thái chờ.
- `lessons` ánh xạ từng ID đến kết quả quan sát có mốc hình. `shots` có một đối tượng cho mỗi shot, cùng thứ tự. Ghi `frame`, `top` (tọa độ đỉnh đầu chia chiều cao hàng), `share` và `change` (điều thay đổi trong cảnh). Xem thêm đầu, giữa và cuối cú máy. Đối chiếu vai, hông, hướng mắt và quan hệ chủ thể với nền.
- `motion` chọn một nhịp cần nhấn. Ví dụ đã đo ở Wrath là `{"start":370,"joint":"hip","axis":"x","values":[394,397,406,425,459,499,499,499]}`. Cần ít nhất sáu tọa độ liên tiếp trước phép chiếu máy. Chọn hip, head, wristL/R hoặc ankleL/R. Khoảng nhỏ nhất phải không quá nửa khoảng lớn nhất trong nhịp nhấn. Có thể dùng chuyển động đều ở đoạn khác. Đo trượt chân trên mặt đường riêng.
- Khi đứng, tính độ cao hông từ độ dài chân và khoảng chân. Kiểm cả hai gối, hai chân trụ và góc thân ở **cùng frame**. Không áp tiêu chí đứng cho pha chạy, ngã hoặc thủ thế.
- Chạy lại `check`. Với Wrath, bộ đo đọc thẳng rig, so từng frame với giới hạn máy, đo dáng f827–833, đối chiếu điểm khớp và số liệu khai báo. Với phần khác phải bổ sung bộ đo tương ứng hoặc ghi rõ phần nào chỉ được kiểm bằng mắt. Không suy ra chất lượng diễn xuất từ số đo. Xem [mốc kiểm tra cũ của Wrath](../projects/vengeance-four-paths/review/wrath/baseline.json).

## 4. Duyệt đúng bản

`BLOCKED` kèm lý do và mã thoát 1. `REVIEW_REQUIRED` mới cho biết đã có hồ sơ để xem. Khi người dùng duyệt bản xem trước, ghi quyết định thật vào `projects/<slug>/review/approval.json` với `approved` bằng true, `source_type` bằng user_feedback, `source_ref` trỏ đến phản hồi và `revisions` ánh xạ mỗi scope tới `reviewId` tương ứng. Không tự duyệt. Chạy `python review.py release VengeanceFourPathsEp01` trước khi gửi render. Thay đổi mã cảnh, thư viện dùng chung, hồ sơ hay ảnh QA sẽ yêu cầu đối chiếu lại.

Bước kiểm ở máy xác minh clip. GitHub Actions dùng mã băm trong biên bản đã lập tại máy, không cần tải clip tham khảo lên. Cần đưa board, ảnh môi trường có quyền sử dụng, hồ sơ, bài học và bằng chứng QA vào đúng bản chạy trên cloud. Không gửi bản render khi chưa được duyệt.

## 5. Biến lỗi đã thấy thành phép thử cho lần sau

Ngay khi tìm ra lỗi, ghi một tệp JSON với `id` duy nhất dạng kebab-case, `source_type`, `source_ref`, `confidence`, `mistake`, `prevent`, `verify`. Dùng `user_feedback` và `observed_pattern` cho lời nhận xét, `local_production_run` và `experiment_result` cho số đo. Nêu rõ việc đã sửa, kết quả kiểm lại và điều còn mở. Có thể giới hạn bằng `slug` và `scope` hoặc thêm mảng `rejectText` cho câu đã bị bác bỏ.

Chạy `python review.py learn <đường-dẫn-tệp.json>`. Lệnh gọi bộ ghi Shorts Forge, thêm ngày và cập nhật INDEX. Chạy lại `context`, kiểm ID mới, áp dụng vào kế hoạch và kiểm lại. Dùng ID mới cho bằng chứng tiếp theo, giữ nguyên dữ liệu lịch sử. Nếu một bài học chỉ áp dụng cho một tập, đặt phạm vi ngay từ đầu.

Mã băm chứng minh tệp còn khớp với bản đã ghi. Không có phép kiểm tự động nào ở đây xác thực người xem, tác giả video, ý nghĩa của từng panel hay sự trung thực của một câu nhận xét. Không dùng chứng từ tự khai để kết luận các điều đó.
