# Bưởi Tuấn Sơn · Hướng dẫn đưa web lên Vercel

## 1. Đưa bản mới lên web

1. Giải nén `buoi-tuan-son-vuon-nha.zip`. Thư mục `web/` chứa toàn bộ trang tĩnh. Giữ nguyên cấu trúc bên trong, gồm cả `assets/` và `avatar.png`.
2. Trong dự án Vercel của trang bán hàng, dùng nội dung `web/` làm thư mục gốc. Nếu giữ nguyên thư mục này trong mã nguồn, đặt **Root Directory** là `web`. Nếu chép nội dung vào gốc dự án cũ, giữ Root Directory hiện tại. Không đưa `Reviews.gs` và hướng dẫn này vào thư mục phục vụ web.
3. Chọn **Other**, để trống lệnh build và dùng thư mục gốc làm đầu ra. Xem thử trước khi đưa lên tên miền `buoisach.thanhtuan.click`. Không cần cài gói JavaScript. Giữ riêng dự án admin.
4. Có thể xem thử cục bộ từ thư mục vừa giải nén bằng `python -m http.server 8080 --directory web` rồi mở `http://localhost:8080`. Dùng HTTPS hoặc localhost để trình duyệt hỗ trợ sao chép.

Khách tự dán và gửi lời nhắn sau khi chọn kênh. Nếu bị chặn sao chép, trang chọn sẵn chữ và hiển thị liên kết để mở ứng dụng sau khi sao chép thủ công. Giá tạm tính chưa bao gồm phí giao. Khách vẫn có thể soạn lời nhắn trên trang đang mở khi mất mạng. Zalo và Facebook cần kết nối để gửi tin.

### Tùy chỉnh giao diện vườn nhà

- Ba ảnh thu nhỏ trên trang chủ cho phép chuyển giữa giỏ bưởi, cảnh hái bưởi và phông theo mùa. Ở chế độ tự động, chủ đề Năm mới và Vườn xanh mở bằng cảnh giỏ bưởi kèm hiệu ứng. Để đổi phông, mở nút chủ đề ở đầu trang.
- Để dùng ảnh thật, thay ảnh WebP trong `web/assets/img/` và giữ tên tệp. `gio-buoi.webp` (1942 × 809) dành cho máy tính, nên đặt giỏ ở nửa phải để chừa chỗ cho chữ. `gio-buoi-nho.webp` (940 × 623) dành cho điện thoại. `hai-buoi.webp` (1344 × 896) dùng cho cảnh hái bưởi và phần giới thiệu vườn. Thay cả ảnh thu nhỏ `gio-buoi.webp` và `hai-buoi.webp` trong `web/assets/thumbs/`.
- Bốn hình màu nước `ve-0.webp` đến `ve-3.webp` trong `web/assets/img/` lần lượt là cây bưởi, quả bưởi, thùng bưởi và xe giao hàng. Hình quả bưởi cũng xuất hiện ở phần tên vườn. `web/assets/me-giay.svg` tạo viền giấy bên dưới ảnh lớn.
- Nút **So sánh vị** đặt hai loại bưởi cạnh nhau. Nhập dữ liệu `brix` và `profile` theo mục 4. Mở chi tiết sản phẩm để xem ảnh cận cảnh và chọn số lượng trước khi soạn tin.

## 2. Cấu hình trong `web/app.js`

Tìm `const CONFIG` ở đầu tệp.

| Biến | Giá trị hoặc cách chỉnh |
| --- | --- |
| `phone` | `0976388240`, giữ số 0 đầu và không chèn khoảng trắng |
| `zalo` | `https://zalo.me/0976388240` |
| `facebook` | `https://www.facebook.com/son.bui.60374` |
| `apiUrl` | Đã điền URL `/exec` của Apps Script hiện tại cho sản phẩm, tồn kho, ảnh và AI |
| `hiddenPhotoIds` | Danh sách ID ảnh cần ẩn. Đã ẩn một biên lai trong giao diện mới. Hãy gỡ ảnh có thông tin riêng tư trong trang quản trị hoặc ngừng trả ảnh qua API vì bộ lọc này chỉ ẩn trên giao diện. |
| `reviewsUrl` | Điền URL `/exec` của Web App đánh giá ở bước 3. Để trống khi dùng chung `apiUrl` |
| `ai` | Đặt `false` để ẩn tư vấn AI. Câu hỏi khẩu vị vẫn hoạt động |
| `videoMp4` | Để trống khi chưa có video. Khi có clip, tạo `web/assets/video/`, chép clip và đặt giá trị `assets/video/thu-hoach.mp4` |
| `youtubeId` | Cách khác là nhập 11 ký tự ID YouTube. Nếu điền cả hai, MP4 được ưu tiên |
| `poster` và `captions` | Ảnh bìa mặc định `assets/img/pic1.jpeg` và đường dẫn phụ đề `.vtt` tùy chọn cho MP4 |

Giỏ bưởi, cảnh hái bưởi và bộ tranh màu nước là hình minh họa tạo bằng AI. Bạn có thể thay bằng ảnh thật của vườn theo hướng dẫn ở mục 1. Khi thiết lập video, khách bấm nút phát thì trình phát mới tải. Nếu thay liên hệ hoặc tên miền, đồng bộ các đường dẫn dự phòng, FAQ, thẻ chia sẻ và JSON-LD trong `index.html`. Địa chỉ hiện liên kết đến [Google Maps của vườn](https://maps.app.goo.gl/AmFgXcWgfctCSGMb9).

## 3. Bật duyệt đánh giá trong Google Sheets

Cách dùng Web App riêng giúp giữ nguyên các hàm đang phục vụ sản phẩm và trang quản trị.

1. Tạo một dự án Apps Script riêng, chép nội dung `Reviews.gs` vào đó. Dùng bảng tính của vườn hoặc một bảng tính riêng tư mới. Trong **Project Settings → Script properties**, đặt `SPREADSHEET_ID` bằng chuỗi nằm giữa `/d/` và `/edit` của URL Google Sheets.
2. Chạy `setupReviews()` một lần với tài khoản có quyền chỉnh sửa bảng. Hàm tạo trang tính `Reviews` với sáu cột `id`, `createdAt`, `name`, `rating`, `comment`, `approved`. Nếu đã có trang cùng tên với cột khác, dùng bảng tính riêng để tránh ghi đè.
3. Triển khai dưới dạng **Web app**, chạy bằng tài khoản chủ vườn và chọn **Anyone** nếu muốn khách không đăng nhập vẫn gửi được. Giữ bảng tính ở chế độ riêng tư. Chép URL kết thúc bằng `/exec` vào `CONFIG.reviewsUrl` rồi cập nhật web.
4. Mở URL đó kèm `?action=getReviews`. Bảng mới trả về `{"ok":true,"reviews":[]}`. Gửi thử một nhận xét, xác nhận bài chưa xuất hiện, rồi tích `approved` trong Sheet và tải lại trang để kiểm tra. Bỏ tích để gỡ bài khỏi kết quả cập nhật tiếp theo.

API chỉ trả tối đa 60 nhận xét đã duyệt. Mọi nhận xét mới đều có `approved = false`, kể cả khi trình duyệt gửi giá trị khác. Trình duyệt lưu riêng bản đã duyệt và các bài chờ gửi. Nếu chưa nhận xác nhận, khách bấm **Gửi lại**. Cùng một ID sẽ được ghi một lần. Người dùng cần tránh đưa số điện thoại và địa chỉ riêng vào nội dung công khai.

**Nếu tích hợp chung Apps Script**, chỉ chép phần phía trên hai hàm `doGet` và `doPost` của tệp mẫu. Chạy thiết lập như trên. Thêm nhánh sau vào `doGet(e)` hiện có, trước nhánh mặc định.

```js
if (e.parameter.action === 'getReviews') return reviewJSON_(getReviews());
```

Trong `doPost(e)` hiện có, sau khi đọc `body` bằng `JSON.parse(e.postData.contents)`, thêm nhánh sau cho đánh giá công khai. Giữ nguyên kiểm tra quyền cho các thao tác quản trị.

```js
if (body.action === 'addReview') return reviewJSON_(addReview(body.review));
```

Cập nhật phiên bản triển khai Apps Script, để `reviewsUrl` trống nếu vẫn dùng URL cũ. Không đưa mật khẩu admin hoặc khóa API vào mã frontend.

## 4. Dữ liệu bán hàng

- `GET ?action=getProducts` trả về `{ok:true, products:[...]}`. Dùng `id` ổn định, `name`, `category`, `price` theo đồng, `priceUnit` như `/kg` hoặc `/hộp`, `unit` mô tả quy cách, `stock` theo đơn vị bán, `image`, `shortDesc`, `fullDesc` và `storage`. `stock = 0` bật **Báo khi có hàng**. Để trống `price` khi cần hỏi vườn. Thêm `brix` và `profile` dạng đối tượng hoặc chuỗi JSON, ví dụ `{"sweet":90,"juicy":90,"aroma":88,"crisp":92}` theo thang 0–100.
- `DEFAULT_PRODUCTS` trong `app.js` là danh mục tham khảo dùng khi chờ API, mất mạng hoặc sản phẩm chưa có trong Sheet. Kiểm tra giá, mô tả và quy cách mẫu trước khi công bố. Các loại chỉ có trong danh mục này luôn được ghi là tham khảo. Muốn bỏ hẳn một loại, xóa cả mục tương ứng trong danh mục tham khảo.
- `GET ?action=getFeedback` trả về `{ok:true, feedback:[{id,image,caption,approved}]}`. Ảnh có thể dùng liên kết HTTPS. Tư vấn tùy chọn gửi `{action:"askAI", question, occasion, taste}` và đọc `{ok:true, ai:{productId,reason}}`.
- `POST` dùng JSON trong nội dung `text/plain;charset=UTF-8`. Với đánh giá, yêu cầu là `{action:"addReview", review:{id,name,rating,comment}}` và xác nhận thành công là `{ok:true, received:true, id}`. Danh sách hỏi mua chỉ ở trình duyệt, không gửi lên Sheet.

## 5. Mã nguồn và tài nguyên

| Đường dẫn trong `web/` | Nội dung |
| --- | --- |
| `index.html` | Bố cục, địa chỉ, FAQ, SEO và JSON-LD |
| `styles.css` | Màu vườn, chế độ tối, bố cục theo màn hình và font cục bộ |
| `app.js` | Dữ liệu, chọn bưởi, tính giá, soạn tin, đánh giá, hiệu ứng chuột và khởi tạo khi cần |
| `pomelo3d.js` | Mô hình 3D chỉ tải khi bấm **Xem bưởi 3D**. Máy yếu giảm chất lượng. Khi tiết kiệm dữ liệu, giảm chuyển động hoặc liên tục chậm, trang dùng ảnh tĩnh |
| `seasons.js` | 10 phông nền, lịch âm và dương 2020–2099 theo giờ Việt Nam. Pháo hoa từ 20 giờ đến trước 2 giờ sáng vào hai đêm giao thừa |
| `avatar.png` | Giữ ở gốc để chia sẻ bằng `https://buoisach.thanhtuan.click/avatar.png` |
| `assets/favicon.png`, `assets/qr-truy-xuat.png` | Biểu tượng trang và mã QR gốc |
| `assets/img/` | `pic1.jpeg` dùng cho sản phẩm và ảnh bìa video. `pic3.jpeg` dùng chung với Cẩm nang. `pic4.jpeg`, `pic5.jpeg` và `pic6.jpeg` là ảnh sản phẩm |
| `assets/img/` và `assets/thumbs/` | Mỗi thư mục gồm `noel.webp`, `nam.webp`, `tet.webp`, `hoa.webp`, `phunu.webp`, `vuon.webp`, `he.webp`, `thu.webp`, `mua.webp`, `qua.webp`. Thư mục thứ hai dùng cho ảnh thu nhỏ trong bảng chọn |
| `assets/fonts/` | `f0.woff2`, `f1.woff2`, `f2.woff2`, `f3.woff2` là Be Vietnam Pro 400/500/600/700. `f4.woff2` là Dancing Script 600. `f5.woff2` và `f6.woff2` là Lora 600/700 |
| Giấy phép | Giữ `assets/icons-LICENSE.txt` cùng `bevietnampro-OFL.txt`, `dancingscript-OFL.txt`, `lora-OFL.txt` trong `assets/fonts/` cho ba bộ chữ |

Khi đưa bản mới lên web, thử mở trang trên điện thoại, chọn một loại theo kg và một hộp, đổi dịp dùng, kiểm tra tổng và nội dung dán vào ứng dụng nhắn tin. Kiểm tra nút Địa chỉ và dùng mục đổi phông để thử giao thừa, bật lại tự động và chuyển giao diện tối.
