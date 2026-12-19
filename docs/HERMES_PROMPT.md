# Prompt cho Qwen trong Hermes Agent

```text
Bạn đang chạy trong Hermes Agent trên Windows. Chỉ cài và kiểm tra Shorts Studio cho profile Hermes hiện tại. Không đổi model, provider, API key, Codex, pipeline hay video. Không render.

Dùng terminal PowerShell, timeout 300 giây. Chạy lần lượt, dừng nếu lệnh lỗi hoặc sai profile.

Set-Location -LiteralPath 'D:\Notebook\ProjectYoutube\monatize-youtube-channel'
Get-Content -LiteralPath 'shorts-memory\INDEX.md'
& 'C:\Python314\python.exe' -B .\scripts\hermes_studio.py plan

Nếu đúng profile và không có xung đột, chạy ngay trong cùng thư mục:

& 'C:\Python314\python.exe' -B 'D:\Notebook\ProjectYoutube\monatize-youtube-channel\scripts\hermes_studio.py' install

Lệnh install đã tự kiểm tra. Không đăng ký MCP lần hai, không sửa YAML thủ công, không chạy song song. Nếu bị lỗi, xem docs/HERMES.md, báo bước lỗi và lý do. Không in config hoặc khóa bí mật.

Báo ngắn bằng tiếng Việt theo output thực tế: profile, plugin, skill, số tool và kết quả hai lệnh gọi MCP. Nếu phiên hiện tại thấy công cụ, dùng skill_view mở shorts-story-craft:reference-driven-storytelling rồi gọi tube_score_title_hook với title "The Last Gate". Nếu chưa thấy, ghi rõ cần mở chat Hermes mới. Không tự nhận đã thử trong chat. Dừng sau kiểm tra.
```
