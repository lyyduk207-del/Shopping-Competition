# ASTRO SHOP ADVENTURE – bản online (máy chủ giữ luật)

Board game 2–5 người chơi qua Internet. Máy chủ Node.js + Socket.IO giữ toàn bộ luật và bài của từng người,
trình duyệt chỉ hiển thị và gửi yêu cầu (nên không gian lận được bằng cách sửa trang web).

## Chạy thử trên máy bạn
Cần Node.js 18 trở lên.
```
npm install
npm start
```
Mở http://localhost:3000, bấm TẠO PHÒNG, gửi mã 4 chữ cái cho bạn bè (cùng mạng thì dùng địa chỉ IP máy bạn:3000).

## Đưa lên Internet (ví dụ Render.com, Railway, Fly.io)
1. Đưa thư mục này lên một kho GitHub.
2. Tạo "Web Service" kiểu Node: Build command `npm install`, Start command `npm start`. Dịch vụ tự cấp biến PORT.
3. Muốn giữ ván khi máy chủ khởi động lại, gắn một ổ đĩa (disk) và đặt biến `DATA_DIR` trỏ vào đó.
   Ván được lưu mỗi khi một hành động kết thúc, tự xóa sau 12 giờ không ai kết nối.
Muốn chạy nhiều máy chủ cùng lúc, xem mục "Nhiều máy chủ" bên dưới.

## Kiểm thử luật tự động
`npm test` cho 3 bot chơi cả ván qua đúng API phòng chơi (`node test/bot.js 5 40000` cho 5 người, giới hạn 40000 bước).

## Cấu trúc
- `server/lib/engine.js`: luật chơi (thẻ, ô, thiên thạch, thắng thua). Đây là file chính để sửa luật; mỗi thẻ là một hàm trong bảng `FX` (thẻ chức năng) hoặc `FZ` (thẻ cung hoàng đạo).
- `server/lib/rooms.js`: phòng, mã phòng, tham gia lại khi mất kết nối, lưu trạng thái.
- `server/server.js`: máy chủ web + Socket.IO.
- `public/`: giao diện, ảnh thẻ và bản đồ cắt từ PDF (`public/img`), tọa độ ô (`public/map.json`).
- `tools/extract_images.py`: cắt lại ảnh từ PDF gốc (cần poppler-utils + Pillow).

## Cách hoạt động ngắn gọn
- Mỗi người có một mã nhận diện lưu trong trình duyệt; mất mạng hoặc tải lại trang thì vào lại phòng là tiếp tục đúng chỗ.
- Mọi lựa chọn (chọn ô, chọn người, dùng thẻ phản ứng) máy chủ gửi riêng cho đúng người cần chọn, và chỉ nhận câu trả lời hợp lệ.
- Người chơi khác chỉ thấy số thẻ trên tay bạn, không thấy nội dung.
- Người chơi mất kết nối quá 2 phút mà đang bị hỏi thì máy chủ tự chọn phương án mặc định để ván không bị treo.

## Đã có
- Đủ 58 thẻ chức năng và 24 thẻ cung hoàng đạo đều có hiệu ứng (thẻ phản ứng như Khai trừ, Gương phản đòn, Kim bài, Quá giang, Có hoạ/Có phúc, Trà sữa, Khoa học viễn tưởng được máy chủ tự hỏi đúng lúc).
- Âm thanh tổng hợp (xúc xắc, lật bài, nổ, thông báo tới lượt) và nút bật/tắt âm thanh, hiệu ứng (lưu trong trình duyệt).
- Tài khoản không bắt buộc: đăng ký/đăng nhập bằng tên + mật khẩu (băm scrypt, lưu trong `DATA_DIR/accounts.json`) để vào lại ván từ thiết bị khác. Khách vẫn chơi được.
- `/mapcheck.html`: vẽ các đường nối giữa ô trên bản đồ kèm mã ô để kiểm tra bằng mắt.
- `node test/e2e.js`: mở 2 trình duyệt thật (cần Playwright) chơi với nhau qua bộ thay thế socket.io để thử giao diện.
- `npm test`: bot chơi cả ván; `node test/coverage.js`: chạy từng thẻ trong hàng trăm tình huống ngẫu nhiên, báo thẻ nào lỗi hoặc treo.

## Còn hạn chế
- Cách hiểu các thẻ đã được chủ dự án duyệt (Đường cấm, Quạt Ba Tiêu không kích hoạt ô, Nhảy sào bỏ qua ô người dùng, Có hoạ cùng chia áp dụng cả sự kiện ô, Kim Ngưu Nữ chỉ định hướng đi hộ...). Còn lại là các điểm trong README mục luật nếu bạn muốn đổi.
- Thẻ A dùng ngoài lượt chỉ dùng được khi không có hành động nào đang diễn ra.
- Bản đồ: các đường nối đã được chủ dự án xác nhận đúng (`/mapcheck.html` để xem lại).
- Giao diện web chưa được thử trên trình duyệt thật; máy chủ và luật đã chạy thử bằng bot.

## Nhiều máy chủ (lớp điều phối phòng)
Đặt biến môi trường `REDIS_URL` (một kho Redis dùng chung) rồi chạy nhiều bản của máy chủ:
- Mỗi phòng do đúng một máy chủ giữ trong bộ nhớ. Người chơi nối vào máy chủ nào cũng được: máy chủ đó chuyển sự kiện qua Redis đến máy chủ giữ phòng và chuyển kết quả ngược lại (`server/lib/cluster.js`).
- Máy chủ giữ phòng chết: máy chủ khác nhận phòng từ bản lưu trong Redis (lưu sau mỗi hành động ổn định), người chơi tự nối lại, ván tiếp tục từ lần lưu gần nhất.
- Tài khoản và mã phòng cũng lưu chung trong Redis. Không có `REDIS_URL` thì chạy một máy chủ như cũ (lưu ván bằng tệp).
- Kiểm thử: `node test/cluster.js` (2 máy chủ, Redis giả, giết máy chủ chủ phòng giữa ván).
- Hướng dẫn từng bước cho người không rành kỹ thuật: xem tài liệu hướng dẫn đi kèm.

## Bản chơi trực tiếp 1 thiết bị
`python3 tools/build_local.py out.html` sinh một file HTML duy nhất (cùng mã luật, chuyền máy giữa người chơi) để chạy ngay trong trình duyệt.
