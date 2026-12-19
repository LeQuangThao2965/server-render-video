---
title: Wrath qua kiểm tra kỹ thuật nhưng chưa đạt về dáng và khoảng cách
category: experiences
source_type: local_production_run
source_ref: projects/vengeance-four-paths/review/wrath/baseline.json | remotion-studio/scripts/verify_wrath.mjs | projects/vengeance-four-paths/blueprints/references/wrath-study.md
confidence: experiment_result
observed_at: 2026-12-17T16:14:02Z
tags: [action, stickman, camera, review]
---

# Wrath qua kiểm tra kỹ thuật nhưng chưa đạt về dáng và khoảng cách

## Bản đã kiểm tra ngày 17/12/2026

- Trước sửa, phép cộng dao động của các khớp cho phép một dáng kéo dài nhiều giây vẫn đạt. Xem blueprints/references/motion-audit.md trong dự án. Số 15 cú máy ở đó là lịch sử. Bản Wrath hiện có 20 cú máy trong f165–872.
- Đã thay hai lần rượt lặp bằng hụt tay, ra lệnh, đối phương đầu hàng, cha ngăn lại, bóng bất tuân và kéo ngược cha. Đã dùng mẫu thời gian Varkyn O9dyrnjhzUQ và Ricochet iBzLtNUspY0 trong wrath-study.md. Video pA3OAR7Aee8 chỉ làm căn cứ về ý tưởng qua mô tả. Không suy ra kỹ thuật máy từ lượt xem.
- Độ dời ngang hông f370–377 là 3, 9, 19, 34, 40, 0, 0 px/frame trước máy quay. verify_wrath.mjs kiểm hai nhịp dừng f375 và f590, ba đoạn đặt chân và phản ứng đầu hàng. Đó là bằng chứng của các nhịp cụ thể, không chứng minh toàn cảnh hay.
- audit_wrath.mjs đo 708 frame. Ở f830, hông cao hơn cổ chân 119,27 px, chân dài 71 + 71 px, cổ chân lệch ngang 43 px. Muốn duỗi gần thẳng cần khoảng 135 px. Thân nghiêng 5,59° trong khi hai gối gập 53,53°. straighten trong wrathMotion.ts thay đổi thân và tay nhưng không nâng đủ hông. legLimit trong choreography.ts chỉ giới hạn độ với. Chưa sửa dáng.
- Chiều cao từ đỉnh vòng đầu đến mặt đất sau phép chiếu chia chiều cao trong hàng có trung vị 69,5%. 184/708 frame vượt 100%. Đây là ước lượng bố cục, không đếm pixel nhìn thấy hoặc số cận mặt. Không có cú máy nào đạt trọn ngưỡng thử 45%. Mốc 45%, gối 12° và thân 8° là lựa chọn kiểm thử cục bộ, không phải công thức thành công hay số liệu của Varkyn.
- Chạy lại bằng node remotion-studio/scripts/audit_wrath.mjs --strict. Hai cảnh báo là tình trạng còn mở. Chưa đánh giá lại bằng phát liên tục sau sửa.

```action-lesson
{
  "id": "upright-intent",
  "mistake": "Chân bám đất nhưng nhân vật vẫn khom kể cả khi diễn ý đứng dậy.",
  "prevent": "Ở nhịp cần đứng thẳng, tính độ cao hông theo chiều dài chân và khoảng chân, cho hông đi lên cùng thân. Khi đang chạy hoặc thủ thế, bảo toàn độ gập có chủ đích.",
  "verify": "Đo cùng một frame có hai chân chạm đất, góc cả hai gối và thân. Không lấy ba giá trị tốt nhất từ ba frame khác nhau. Ghi lý do nếu cảnh không có nhịp đứng."
}
```

```action-lesson
{
  "id": "spacing-and-acting",
  "mistake": "Dao động thở, rung máy hoặc động tác lặp làm kiểm tra chuyển động cũ báo đạt.",
  "prevent": "Gắn ý định, trở ngại và hậu quả vào nhịp. Đổi khoảng cách giữa các pose theo lực, giữ ngắn lúc chạm rồi cho cơ thể chịu lực. Không sao chép dãy số của Wrath.",
  "verify": "Xem strip liên tiếp quanh chuyển hướng, kiểm độ dời khớp trước máy và chân theo mặt đất. Xem ở 1× không tiếng, kể lại điều đã đổi sau cú đánh."
}
```
