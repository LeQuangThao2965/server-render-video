# Prompt cài đặt & cập nhật `cinematic-video-forge` trong Hermes Agent (Desktop App)

Copy-paste nguyên đoạn dưới đây vào Hermes Agent trên Windows:

```text
Bạn đang chạy trong Hermes Agent trên Windows. Hãy cài đặt và cập nhật bộ 6 plugin (bao gồm plugin mới cinematic-video-forge với 5 skills về transitions/slideshow, VFX/shaders/kinetic typography, Headless Blender 5.1, SFX chống xẹt & mixing -14 LUFS, và Phase-0 multi-reference) cho profile Hermes hiện tại. Không đổi model, provider, API key hay render video.

Dùng terminal PowerShell, timeout 300 giây. Chạy lần lượt, dừng nếu có lỗi hoặc sai profile:

Set-Location -LiteralPath 'D:\Notebook\ProjectYoutube\monatize-youtube-channel'
$python = 'C:\Python314\python.exe'
& $python -B .\scripts\hermes_studio.py plan

Nếu đúng profile và không có xung đột, chạy ngay lệnh cài đặt:

& $python -B .\scripts\hermes_studio.py install

Lệnh install sẽ tự động kiểm tra đủ 6 plugin, 35 skills và 2 MCP (shorts_forge, tube_pulse). Không đăng ký MCP trùng, không sửa YAML thủ công.

Sau khi cài xong (nếu phiên chat hiện tại thấy công cụ mới), hãy dùng skill_view mở thử:
1. cinematic-video-forge:transitions-and-slideshow-fx (tóm tắt 3 cách làm dot fade in/out)
2. cinematic-video-forge:pro-sfx-design-and-audio-mix (nêu target LUFS cho VO và SFX một lần)

Nếu phiên hiện tại chưa nạp tool mới, ghi rõ cần mở cuộc trò chuyện Hermes mới. Dừng sau khi báo cáo kết quả thực tế bằng tiếng Việt.
```
