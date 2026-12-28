# Shorts Studio trên Hermes Agent cho Windows

[Prompt ngắn cho Qwen](HERMES_PROMPT.md) · [Trình cài](../scripts/hermes_studio.py) · [Định dạng Agent Plugins v1 của Hermes](https://hermesagent.com/docs/guides/build-a-hermes-plugin)

Đã thử với Hermes Agent Desktop 1.0.6 trên Windows và Python dự án 3.14.3. Dùng terminal PowerShell của Hermes. Cài vào **profile đang dùng** do `hermes config path` xác định. Kiểm tra đường dẫn trước khi cài, đặc biệt khi dùng nhiều profile. Nếu CLI và app không trỏ cùng profile, dừng và chọn đúng profile. Không ghép đường dẫn từ tên người dùng.

```powershell
Set-Location -LiteralPath 'D:\Notebook\ProjectYoutube\monatize-youtube-channel'
$python = 'C:\Python314\python.exe'
& $python -B .\scripts\hermes_studio.py plan
& $python -B .\scripts\hermes_studio.py install
```

- `plan` liệt kê những gói định cài, giữ nguyên hoặc cập nhật. Kiểm tra đích trước khi chạy lệnh thứ hai.
- `install` đóng gói từ nguồn tại chỗ, lưu bản sao cấu hình và gói cũ vào thư mục backups của profile khi có thay đổi. Hermes tự bật từng gói qua `hermes plugins enable`. Có thể mất vài phút cho lần đầu. Đừng mở thêm một lượt khi lệnh còn chạy.
- `check` chỉ kiểm tra. Dùng cùng Python đã cài. `install` đã bao gồm bước này. Mở cuộc trò chuyện mới để nạp lại danh sách công cụ.
- Cập nhật bằng cách chạy lại `install` sau khi sửa skill trong kho. Bản đã cài có dấu nhận diện và mã băm. Nếu có bản không thuộc trình cài, bản đã sửa tay, thư mục liên kết hoặc MCP trùng, trình cài sẽ dừng. Không xóa gói thủ công để ép cài. Nếu CLI dừng giữa chừng, xem thông báo và chạy lại sau khi xử lý nguyên nhân. Những gói đã cài hợp lệ sẽ được dùng lại.
- Khi muốn tắt một gói, dùng trang Plugins hoặc `hermes plugins disable <tên-gói>`. Lệnh `install` sẽ bật lại cả sáu. Muốn xem trạng thái sau khi tự tắt thì dùng `hermes plugins list --user --plain`.

## Hermes nạp những gì?

| Gói | Skill | Ví dụ cho skill_view | MCP |
| --- | ---: | --- | --- |
| shorts-forge | 9 | shorts-forge:shorts-pipeline | shorts_forge |
| tube-pulse | 2 | tube-pulse:tube-research-engine | tube_pulse |
| shorts-story-craft | 4 | shorts-story-craft:reference-driven-storytelling | — |
| stickman-animation-studio | 5 | stickman-animation-studio:stickman-animation-timing | — |
| roblox-animation-studio | 10 | roblox-animation-studio:roblox-anti-fail-qa | — |
| cinematic-video-forge | 5 | cinematic-video-forge:transitions-and-slideshow-fx | — |

Các gói dùng `plugin.json`, `skills/<tên>/SKILL.md` và hai tệp `mcp.json` theo chuẩn portable. Skill được sao chép và chuẩn hóa phần đầu YAML. Không nhập agent, hook hay quyền của Codex. Hai máy chủ chạy bằng mã nguồn trong repo, qua Python đã chọn khi cài. Giữ repo tại chỗ và chỉ chạy mã đã tin cậy. Khi khởi động MCP, Hermes cần tìm được `python.exe` trên PATH.

Kiểm tra dùng trình nạp của Hermes, đối chiếu đường dẫn và đọc từng skill bằng `skill_view` với tiền xử lý tắt. Sau đó kiểm tra chủ sở hữu MCP, bắt tay stdio, so danh sách tool với mã nguồn, tìm `action-lesson` từ bộ nhớ dự án và chấm một tiêu đề ngoại tuyến. Không gọi model, tải video, tạo ảnh, chạy TTS hay phát hành. Lệnh `hermes mcp test` của bản 1.0.6 chỉ tra mục MCP riêng trong cấu hình, có thể không thấy máy chủ do plugin cung cấp. Không thêm mục trùng để xử lý trường hợp đó.

### Kiểm tra trong một chat mới

Gửi nguyên đoạn này nếu phiên cài đặt chưa cập nhật công cụ.

> Chỉ kiểm tra kết nối, không dùng terminal. Dùng skill_view mở shorts-story-craft:reference-driven-storytelling rồi cho biết một chỉ dẫn thực tế. Tìm tool shorts_memory_search của shorts_forge, gọi với query="action-lesson", max_results=1. Tìm tool tube_score_title_hook của tube_pulse và gọi với title="The Last Gate". Dùng đúng tên tool do Hermes cung cấp. Báo tên skill, đường dẫn kết quả và overallScore thật. Đánh dấu phần thiếu, không suy đoán.

Kết quả PASS của script không xác nhận model trong chat đã chọn gọi công cụ. Nếu script đạt nhưng chat thiếu tool, kiểm tra quyền MCP, bộ lọc công cụ và profile trong Hermes. Không mở rộng quyền mặc định.

### Dành cho Qwen local

Chỉ mở 1–2 skill liên quan khi cần. Khi làm video, đọc INDEX và tài liệu [ACTION_REVIEW](ACTION_REVIEW.md), chọn đúng một scope và chạy context trước. Giữ nguyên các bước kiểm tra của dự án. Ảnh tạo sinh chỉ dùng cho nghiên cứu hoặc nền trống đã kiểm tra. Đo rig xong vẫn cần xem hình. Nếu phiên không có khả năng nhìn ảnh, ghi rõ chưa kiểm tra bằng mắt.

### Khi thiếu thư viện

Máy đã thử có đủ thư viện. Chỉ dùng môi trường phụ nếu `plan` báo thiếu module. Không cài vào Python đóng gói của Hermes. Từ thư mục repo, dùng Python 3.14 có sẵn để tạo môi trường riêng cho MCP. Việc tải thư viện cần Internet.

```powershell
& 'C:\Python314\python.exe' -m venv .venv-hermes
$python = (Resolve-Path '.\.venv-hermes\Scripts\python.exe').Path
& $python -m pip install -r .\scripts\requirements-hermes.txt
& $python -B .\scripts\hermes_studio.py plan
```

Sau đó dùng cùng biến `$python` để cài và kiểm tra. Nếu Hermes thay đổi API nội bộ sau khi cập nhật, kiểm tra `hermes --version` và phần tích hợp `use_hermes_runtime`. Không đánh dấu PASS nếu chỉ mới thấy thư mục plugin.

Kiểm thử hồi quy từ repo bằng `python -B -m unittest discover -s scripts -p test_hermes_studio.py -v`. Bộ test dùng profile tạm và MCP thật. Kích hoạt CLI trong unit test được mô phỏng.
