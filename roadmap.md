# Roadmap

## Đã xong
- [x] Chơi thử game 2D: quăng cần, chờ phao, giật, kéo cá, đứt thẻo, bán cá, hướng dẫn, số điện thoại
- [x] Tách luật chơi ra `src/game/rules.ts` + kiểm thử (9/9 đạt), chỉnh cho cá lớn kéo lên được
- [x] Lovable Cloud: tin nhắn trò chuyện, bảng xếp hạng cá, túi đồ người chơi
- [x] Đăng nhập Google / Lovable
- [x] Cửa hàng đồ câu ảnh hưởng tới lượt câu
- [x] Chat cộng đồng + bảng xếp hạng + "đang ngồi câu"
- [x] Cảnh 3D + nút chuyển 2D / 3D, chơi thử được trong 3D

## Yêu cầu mới (14:38 UTC)
- [ ] 4 hồ câu, tổng 50.000 điểm câu; mỗi hồ có sức chứa + số điểm đã thả
- [ ] Trang quản trị: lập hồ, thả cá (số lượng, loại, giá), sửa vật tư câu, bật/tắt
- [ ] Thêm đầy đủ vật tư câu cá (cần, dây, phao, mồi, lưỡi, chì, rọng, phụ kiện…)
- [ ] Game chọn hồ để câu, cá và giá lấy từ dữ liệu quản trị
- [ ] Hướng dẫn xuất bản game lên trang web (và cho phép người dùng tự xuất bản)

## Cần người dùng
- [ ] Người dùng đăng nhập (Google / Lovable) rồi cho tôi biết email để cấp quyền quản trị

## Ghi chú
- "Chơi online" = cùng hồ + xếp hạng (đã xác nhận 14:34 UTC)
- 3D: three + @react-three/fiber@^9 + @react-three/drei@^10, nạp bằng lazy + ClientOnly
