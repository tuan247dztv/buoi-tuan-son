'use strict';

// Chỉnh liên hệ, API và video tại đây. Đường dẫn tương đối tính từ index.html.
const CONFIG = Object.freeze({
  phone: '0976388240',
  zalo: 'https://zalo.me/0976388240',
  facebook: 'https://www.facebook.com/son.bui.60374',
  apiUrl:
    'https://script.google.com/macros/s/AKfycbyxV6Z07FJxxNs4s-1wcgQfvz9qRfzStxQXgPWPwgSp7Ea8Yh3eV5N4COlojrXGBz6J_A/exec',
  reviewsUrl: '', // Để trống nếu getReviews và addReview nằm trong API chính
  ai: true,
  // Không hiển thị hoặc lưu đệm ảnh giao dịch trong album khách hàng.
  hiddenPhotoIds: ['fb-mxyf4sx3'],
  videoMp4: '', // Ví dụ assets/video/thu-hoach.mp4
  youtubeId: '', // Chỉ nhập ID 11 ký tự. MP4 được ưu tiên.
  poster: 'assets/img/pic1.jpeg',
  captions: '', // Tệp WebVTT nếu có
});
const stateKey = 'tuanSon_inquiry_v2';
const productKey = 'buoi_tuanson_products_v1';
const pendingKey = 'ts_pending_reviews_v1';
const approvedKey = 'ts_public_reviews_v1';
const savedPhotos = 'buoi_tuanson_feedback_v1';
const linkFor = { phone: 'tel:' + CONFIG.phone, zalo: CONFIG.zalo, facebook: CONFIG.facebook };
const phoneText = CONFIG.phone.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');

// Danh mục tham khảo có sẵn ngay cả khi Google Sheets phản hồi chậm.
const DEFAULT_PRODUCTS = [
  {
    id: 'buoi-do-tan-lac',
    name: 'Bưởi đỏ Tân Lạc',
    category: 'buoi-do',
    categoryLabel: 'Bưởi Đỏ',
    price: 25000,
    priceUnit: '/kg',
    originalPrice: 30000,
    unit: 'quả (1.2 – 1.5kg)',
    brix: 12.8,
    badge: 'Mới thu hoạch',
    badgeTone: 'green',
    image: 'assets/img/pic1.jpeg',
    shortDesc: 'đỏ ngon ngọt đậm vị',
    fullDesc: 'đỏ ngon ngọt đậm vị',
    storage: 'Bảo quản nơi khô thoáng mát từ 15 – 25 ngày.',
    profile: { sweet: 90, juicy: 90, aroma: 88, crisp: 92 },
  },
  {
    id: 'buoi-dien-lao',
    name: 'Bưởi Diễn Đặc Sản Lão Vườn',
    category: 'dien',
    categoryLabel: 'Bưởi Diễn',
    price: 45000,
    originalPrice: 55000,
    unit: 'quả (0.9 – 1.1kg)',
    brix: 13.5,
    badge: 'Ngọt đậm nhất',
    badgeTone: 'warm',
    image: 'assets/img/pic3.jpeg',
    shortDesc: 'Tép vàng óng ráo tay, hương thơm dịu đặc trưng, để càng héo càng ngọt sâu.',
    fullDesc:
      'Thu hái từ những gốc bưởi Diễn lão trên 15 năm tuổi tại vườn Tuấn Sơn. Vỏ mỏng vàng ươm, múi ráo không nát, vị ngọt đậm đà chuẩn vị Hà Thành.',
    storage: 'Để nơi khô thoáng tự nhiên được 45 – 60 ngày, càng xuống nước càng ngọt.',
    profile: { sweet: 96, juicy: 84, aroma: 98, crisp: 90 },
  },
  {
    id: 'buoi-da-xanh',
    name: 'Bưởi Da Xanh Ruột Hồng Tuyển Chọn',
    category: 'da-xanh',
    categoryLabel: 'Da Xanh',
    price: 68000,
    originalPrice: 78000,
    unit: 'quả (1.4 – 1.6kg)',
    brix: 12.4,
    badge: 'Bán chạy #1',
    badgeTone: 'ruby',
    image: 'assets/img/pic4.jpeg',
    shortDesc: 'Tép hồng ngọc mọng nước, giòn ngọt thanh mát, không hạt, cực kỳ dễ tách múi.',
    fullDesc:
      'Bưởi Da Xanh loại 1 nặng tay, da xanh mướt ánh vàng nhẹ khi chín tới. Tép hồng ngọc đều đẹp, vị ngọt thanh giòn sần sật rất nịnh miệng.',
    storage: 'Ngon nhất khi ăn trong 10 – 14 ngày ở nhiệt độ phòng hoặc ngăn mát tủ lạnh.',
    profile: { sweet: 88, juicy: 96, aroma: 85, crisp: 95 },
  },
  {
    id: 'buoi-nam-roi',
    name: 'Bưởi Năm Roi Không Hạt',
    category: 'nam-roi',
    categoryLabel: 'Năm Roi',
    price: 52000,
    originalPrice: 60000,
    unit: 'quả (1.2 – 1.4kg)',
    brix: 11.8,
    badge: 'Không hạt • Thanh mát',
    badgeTone: 'green',
    image: 'assets/img/pic5.jpeg',
    shortDesc: 'Dáng quả lê truyền thống, vị ngọt dịu pha chút chua thanh giải ngấy tuyệt vời.',
    fullDesc:
      'Bưởi Năm Roi tuyển chọn quả chắc nặng, hoàn toàn không hạt, tép vàng nhạt mọng nước. Thích hợp ăn tráng miệng hằng ngày và làm gỏi bưởi tôm thịt.',
    storage: 'Bảo quản nơi thoáng mát từ 15 – 20 ngày, ăn mát lạnh càng đậm vị.',
    profile: { sweet: 80, juicy: 94, aroma: 86, crisp: 88 },
  },
  {
    id: 'hop-qua-dai-cat',
    name: 'Hộp Quà Biếu Tuấn Sơn (Cặp Đại Cát)',
    category: 'qua-bieu',
    categoryLabel: 'Quà biếu',
    price: 265000,
    originalPrice: 310000,
    unit: 'hộp 2 quả VIP + thiệp',
    brix: 13.0,
    badge: 'Quà biếu sang trọng',
    badgeTone: 'warm',
    image: 'assets/img/pic6.jpeg',
    shortDesc:
      'Hộp mây tre đan thủ công lót giấy rơm, thắt ruy băng lụa vàng cùng 2 quả tuyển VIP có cuống lá tươi.',
    fullDesc:
      'Thiết kế riêng cho dịp lễ Tết, thăm hỏi đối tác và gia đình. Gồm 2 quả bưởi loại tuyển thượng hạng nguyên cuống lá xanh mướt, kèm túi xách và thiệp viết tay.',
    storage: 'Trưng bày sang trọng từ 15 – 30 ngày, giữ nguyên hương thơm tinh dầu tự nhiên.',
    profile: { sweet: 92, juicy: 92, aroma: 95, crisp: 94 },
  },
  {
    id: 'thung-10-buoi-dien',
    name: 'Thùng Gia Đình 10 Quả Bưởi Diễn',
    category: 'dien',
    categoryLabel: 'Bưởi Diễn',
    price: 410000,
    originalPrice: 450000,
    unit: 'thùng 10 quả (tặng 1 quả thử)',
    brix: 13.5,
    badge: 'Tiết kiệm 40.000đ',
    badgeTone: 'green',
    image: 'assets/img/pic3.jpeg',
    shortDesc: 'Đóng thùng thoáng khí tiêu chuẩn nhà vườn, tặng thêm 1 quả ăn thử ngay khi giao.',
    fullDesc:
      'Lựa chọn kinh tế nhất cho gia đình yêu thích Bưởi Diễn. Mỗi thùng gồm 10 quả đồng đều trọng lượng từ vườn lão, bảo hành từng quả 1 đổi 1.',
    storage: 'Xếp nơi khô ráo thoáng gió, có thể thưởng thức dần suốt 2 tháng.',
    profile: { sweet: 96, juicy: 84, aroma: 98, crisp: 90 },
  },
  {
    id: 'combo-3-vi',
    name: 'Combo Khám Phá 3 Vị Tuấn Sơn',
    category: 'qua-bieu',
    categoryLabel: 'Combo',
    price: 159000,
    originalPrice: 185000,
    unit: 'set 3 quả (Diễn + Da Xanh + Năm Roi)',
    brix: 12.6,
    badge: 'Trải nghiệm trọn vị',
    badgeTone: 'ruby',
    image: 'assets/img/pic1.jpeg',
    shortDesc: 'Thưởng thức trọn vẹn 3 dòng bưởi đặc sản ngon nhất của vườn Tuấn Sơn trong một lần đặt.',
    fullDesc:
      'Gồm 1 Bưởi Diễn lão ngọt đậm, 1 Bưởi Da Xanh ruột hồng giòn ngọt và 1 Bưởi Năm Roi không hạt thanh mát — lý tưởng cho khách lần đầu trải nghiệm.',
    storage: 'Gợi ý ăn Năm Roi trước, sau đó đến Da Xanh và để Bưởi Diễn xuống nước ăn sau cùng.',
    profile: { sweet: 90, juicy: 93, aroma: 92, crisp: 92 },
  },
];

// Biểu tượng Lucide, giấy phép trong assets/icons-LICENSE.txt
document.body.insertAdjacentHTML(
  'afterbegin',
  `<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true"><symbol id="icon-menu">
      <line x1="4" x2="20" y1="12" y2="12" />
      <line x1="4" x2="20" y1="6" y2="6" />
      <line x1="4" x2="20" y1="18" y2="18" />
    </symbol><symbol id="icon-x">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </symbol><symbol id="icon-search">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </symbol><symbol id="icon-heart">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </symbol><symbol id="icon-shopping-bag">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </symbol><symbol id="icon-chevron-down">
      <path d="m6 9 6 6 6-6" />
    </symbol><symbol id="icon-chevron-left">
      <path d="m15 18-6-6 6-6" />
    </symbol><symbol id="icon-chevron-right">
      <path d="m9 18 6-6-6-6" />
    </symbol><symbol id="icon-leaf">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </symbol><symbol id="icon-sprout">
      <path d="M7 20h10" />
      <path d="M10 20c5.5-2.5.8-6.4 3-10" />
      <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
      <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
    </symbol><symbol id="icon-citrus">
      <path d="M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z" />
      <path d="M19.65 15.66A8 8 0 0 1 8.35 4.34" />
      <path d="m14 10-5.5 5.5" />
      <path d="M14 17.85V10H6.15" />
    </symbol><symbol id="icon-trees">
      <path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z" />
      <path d="M7 16v6" />
      <path d="M13 19v3" />
      <path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5" />
    </symbol><symbol id="icon-tree-pine">
      <path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z" />
      <path d="M12 22v-3" />
    </symbol><symbol id="icon-snowflake">
      <line x1="2" x2="22" y1="12" y2="12" />
      <line x1="12" x2="12" y1="2" y2="22" />
      <path d="m20 16-4-4 4-4" />
      <path d="m4 8 4 4-4 4" />
      <path d="m16 4-4 4-4-4" />
      <path d="m8 20 4-4 4 4" />
    </symbol><symbol id="icon-sun">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </symbol><symbol id="icon-flower-2">
      <path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1" />
      <circle cx="12" cy="8" r="2" />
      <path d="M12 10v12" />
      <path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z" />
      <path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z" />
    </symbol><symbol id="icon-gift">
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
    </symbol><symbol id="icon-moon">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </symbol><symbol id="icon-wheat">
      <path d="M2 22 16 8" />
      <path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z" />
      <path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z" />
      <path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z" />
      <path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z" />
      <path d="M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z" />
      <path d="M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z" />
      <path d="M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z" />
    </symbol><symbol id="icon-calendar-clock">
      <path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h5" />
      <path d="M17.5 17.5 16 16.3V14" />
      <circle cx="16" cy="16" r="6" />
    </symbol><symbol id="icon-check">
      <path d="M20 6 9 17l-5-5" />
    </symbol><symbol id="icon-shield-check">
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </symbol><symbol id="icon-truck">
      <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
      <path d="M15 18H9" />
      <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
      <circle cx="17" cy="18" r="2" />
      <circle cx="7" cy="18" r="2" />
    </symbol><symbol id="icon-hand-heart">
      <path d="M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16" />
      <path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9" />
      <path d="m2 15 6 6" />
      <path d="M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z" />
    </symbol><symbol id="icon-headset">
      <path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z" />
      <path d="M21 16v2a4 4 0 0 1-4 4h-5" />
    </symbol><symbol id="icon-phone">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </symbol><symbol id="icon-map-pin">
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </symbol><symbol id="icon-message-circle">
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    </symbol><symbol id="icon-star">
      <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
    </symbol><symbol id="icon-plus">
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </symbol><symbol id="icon-minus">
      <path d="M5 12h14" />
    </symbol><symbol id="icon-trash-2">
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </symbol><symbol id="icon-bell">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </symbol><symbol id="icon-copy">
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </symbol><symbol id="icon-package">
      <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />
      <path d="M12 22V12" />
      <path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7" />
      <path d="m7.5 4.27 9 5.15" />
    </symbol><symbol id="icon-clock-3">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16.5 12" />
    </symbol><symbol id="icon-sliders-horizontal">
      <line x1="21" x2="14" y1="4" y2="4" />
      <line x1="10" x2="3" y1="4" y2="4" />
      <line x1="21" x2="12" y1="12" y2="12" />
      <line x1="8" x2="3" y1="12" y2="12" />
      <line x1="21" x2="16" y1="20" y2="20" />
      <line x1="12" x2="3" y1="20" y2="20" />
      <line x1="14" x2="14" y1="2" y2="6" />
      <line x1="8" x2="8" y1="10" y2="14" />
      <line x1="16" x2="16" y1="18" y2="22" />
    </symbol><symbol id="icon-circle-check">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </symbol><symbol id="icon-refresh-ccw">
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </symbol><symbol id="icon-shopping-basket">
      <path d="m15 11-1 9" />
      <path d="m19 11-4-7" />
      <path d="M2 11h20" />
      <path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4" />
      <path d="M4.5 15.5h15" />
      <path d="m5 11 4-7" />
      <path d="m9 11 1 9" />
    </symbol><symbol id="icon-badge-check">
      <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
      <path d="m9 12 2 2 4-4" />
    </symbol><symbol id="icon-tag">
      <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
      <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
    </symbol><symbol id="icon-send">
      <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
      <path d="m21.854 2.147-10.94 10.939" />
    </symbol><symbol id="icon-proportions">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="M12 9v11" />
      <path d="M2 9h13a2 2 0 0 1 2 2v9" />
    </symbol></svg>`,
);
document.body.insertAdjacentHTML(
  'afterbegin',
  '<svg style="display:none" aria-hidden="true"><symbol id="icon-pause"><path d="M8 5v14m8-14v14" stroke-width="3.5"/></symbol><symbol id="icon-play"><path d="M6 4v16l13-8Z" fill="currentColor"/></symbol></svg>',
);

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const icon = (n) =>
  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-' + n + '"/></svg>';
const money = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ';
const norm = (s) =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd');
const read = (k, f) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? f;
  } catch {
    return f;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};
const btn = (act, label, i = '', cls = '', id = '') =>
  `<button type="button" class="btn ${cls}" data-act="${act}" data-id="${esc(id)}">${i ? icon(i) : ''}${esc(label)}</button>`;
const circle = (act, i, label, id = '') =>
  `<button type="button" aria-label="${esc(label)}" class="round" data-act="${act}" data-id="${esc(id)}">${icon(i)}</button>`;
document.querySelectorAll('[data-i]').forEach((el) => (el.outerHTML = icon(el.dataset.i)));
const dialog = $('#modal');
const listOf = (value) => (Array.isArray(value) ? value : []);
const previous = read('buoi_tuanson_state_v1', null);
const saved = read(stateKey, null);
const state = {
  theme: (saved?.theme ?? previous?.theme) === 'dark' ? 'dark' : 'light',
  favorites: listOf(saved?.favorites ?? previous?.favorites).filter((v) => typeof v === 'string'),
  selected: listOf(saved?.selected).filter(
    (c) => c?.id && typeof c.name === 'string' && Number.isInteger(c.qty) && c.qty > 0,
  ),
  use: saved?.use === 'Biếu tặng' ? 'Biếu tặng' : 'Ăn gia đình',
};
document.documentElement.classList.toggle('dark', state.theme === 'dark');
document.querySelectorAll('[data-channel]').forEach((a) => (a.href = linkFor[a.dataset.channel]));
document.querySelectorAll('[data-number]').forEach((span) => (span.textContent = phoneText));
let toastTimer, modalTrigger;

function toast(msg) {
  const el = $('#toast');
  (dialog.open ? dialog : document.body).append(el);
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 3200);
}
function show(title, markup) {
  if (!dialog.open)
    modalTrigger = document.activeElement.closest('#floatingContactWrap')
      ? $('#contactFabBtn')
      : document.activeElement;
  $('#toast').hidden = true;
  $('#content').innerHTML =
    `<div class="row top"><h2 id="dialogTitle">${esc(title)}</h2>${circle('close', 'x', 'Đóng')}</div><div class="stack">${markup}</div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  const heading = $('#dialogTitle');
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}
dialog.addEventListener('click', (e) => {
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  if (e.target === dialog && (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom))
    dialog.close();
});
dialog.onclose = () => {
  if (dialog.open) return;
  $('#toast').hidden = true;
  document.body.append($('#toast'));
  const source =
    modalTrigger?.isConnected && modalTrigger !== document.body
      ? modalTrigger
      : [...document.querySelectorAll('#products [data-act]')].find(
          (el) => el.dataset.id === modalTrigger?.dataset.id && el.dataset.act === modalTrigger?.dataset.act,
        );
  (source || $('.shortlist'))?.focus({ preventScroll: true });
};
// Native modal dialogs make the background inert. Keep Tab cycling within each dialog.
document.querySelectorAll('dialog').forEach((box) =>
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      box.close();
      return;
    }
    if (e.key !== 'Tab') return;
    const nodes = [...box.querySelectorAll('a[href],button,input,textarea,select,[tabindex="0"]')].filter(
      (el) => !el.disabled && el.getClientRects().length,
    );
    const first = nodes[0],
      last = nodes.at(-1);
    if (!first) return;
    if (!nodes.includes(document.activeElement) || document.activeElement === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  }),
);

const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
const conserve = () => !!navigator.connection?.saveData || prefersStill.matches;
const seasonArtLayer = createSeasonEffects($('#seasonArt'));
let effectsOn = !conserve() && read('ts_motion', true),
  demoTimer = null,
  shownTheme = null;
function updateEffects() {
  document.dispatchEvent(new Event('motionchange'));
  const key = shownTheme[0],
    night = midnightFestival();
  const demo = demoTimer !== null;
  seasonArtLayer.use(key, demo || night === key, effectsOn || demo);
  for (const control of [$('#motion'), $('#photoMotion')]) {
    control.innerHTML = icon(demo ? 'x' : effectsOn ? 'pause' : 'play');
    control.title = demo ? 'Kết thúc xem thử' : effectsOn ? 'Tạm dừng hiệu ứng' : 'Bật hiệu ứng';
    control.setAttribute('aria-label', control.title);
  }
}
// Bộ ảnh mở đầu. Thay ảnh không làm mất lựa chọn lịch và hiệu ứng theo mùa.
const banner = $('.hero');
const sceneButtons = [...document.querySelectorAll('[data-act="scene"]')];
const orchardCopy = $('.intro p').textContent.trim();
const harvestCopy = 'Từ lúc bọc quả trên cành đến khi cắt cuống, nhà mình đều nâng niu từng trái bưởi.';
function setScene(scene, animate = true) {
  if (banner.classList.contains('liveFruit')) $('#viewFruit').click();
  const before = banner.dataset.scene;
  banner.dataset.scene = scene;
  const harvest = scene === 'harvest';
  $('.intro .script').textContent = harvest ? 'Một ngày hái bưởi' : 'Ngọt lành từng múi';
  $('.intro p').textContent = harvest ? harvestCopy : orchardCopy;
  const link = $('.ctas a');
  link.href = harvest ? '#cau-chuyen' : '#san-pham';
  link.innerHTML = harvest ? icon('trees') + 'Ghé nhà vườn' : icon('shopping-basket') + 'Chọn bưởi ngay';
  sceneButtons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === scene));
  if (animate && before !== scene && effectsOn && banner.animate) {
    $('.photo').animate(
      [
        { opacity: 0.48, transform: 'scale(1.025)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 530, easing: 'ease-out' },
    );
    $('.intro .script').animate(
      [
        { opacity: 0.2, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 370, easing: 'ease-out' },
    );
  }
}
for (const anchor of document.querySelectorAll('.assurances a')) {
  anchor.addEventListener('click', () => {
    const target = document.querySelector(anchor.hash);
    if (target?.matches('details')) target.open = true;
  });
}
if (['#van-chuyen', '#doi-buoi'].includes(location.hash)) {
  document.querySelector(location.hash).open = true;
}

function renderTheme(t = currentTheme()) {
  shownTheme = t;
  const [key, label, , sym, gold] = t;
  document.documentElement.style.setProperty('--photo', 'url(assets/img/' + key + '.webp)');
  document.documentElement.style.setProperty('--gold', gold);
  $('#theme').innerHTML =
    icon(sym) + '<span>' + (demoTimer ? 'Giao thừa' : label) + '</span>' + icon('chevron-down');
  $('#theme').title = demoTimer
    ? 'Xem thử giao thừa'
    : 'Phông nền ' + label + ' · ' + (savedTheme() ? 'Đã chọn' : 'Tự động');
  $('#seasonThumb').src = 'assets/thumbs/' + key + '.webp';
  const seasonal = sceneButtons.at(-1);
  seasonal.title = 'Phông ' + label;
  seasonal.setAttribute('aria-label', 'Xem phông ' + label);
  const morning = (key === 'nam' || key === 'vuon') && !savedTheme() && !demoTimer && !midnightFestival();
  setScene(morning ? 'basket' : 'season', false);
  updateEffects();
}
function endPreview() {
  if (demoTimer === null) return;
  clearTimeout(demoTimer);
  demoTimer = null;
  renderTheme();
}
function previewEve() {
  dialog.close();
  clearTimeout(demoTimer);
  demoTimer = setTimeout(endPreview, 12000);
  renderTheme(themes.find((t) => t[0] === 'tet'));
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function toggleEffects() {
  if (demoTimer) {
    endPreview();
    return;
  }
  effectsOn = !effectsOn;
  save('ts_motion', effectsOn);
  updateEffects();
  if (dialog.open) dialog.close();
}
function chooseTheme(key) {
  clearTimeout(demoTimer);
  demoTimer = null;
  try {
    key ? localStorage.setItem('ts_season', key) : localStorage.removeItem('ts_season');
  } catch {}
  renderTheme(themes.find((t) => t[0] === key) || currentTheme());
  if (dialog.open) dialog.close();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function themePicker() {
  endPreview();
  const dark = document.documentElement.classList.contains('dark');
  const automatic = themes.find((t) => t[0] === themeForDate())[1];
  show(
    'Phông nền theo mùa',
    btn(
      'auto',
      (savedTheme() ? 'Bật tự động' : 'Đang tự động') + ' · ' + automatic,
      'calendar-clock',
      savedTheme() ? 'outline' : '',
    ) +
      '<div class="previewActions">' +
      btn('preview', 'Xem thử giao thừa', 'play', 'outline') +
      btn('motion', effectsOn ? 'Tắt hiệu ứng' : 'Bật hiệu ứng', effectsOn ? 'pause' : 'play', 'outline') +
      '</div>' +
      '<p class="muted">Pháo hoa từ 20 giờ đến 2 giờ sáng cả hai đêm giao thừa, theo giờ Việt Nam. Chọn ảnh để giữ phông trên máy này.</p><div class="themes">' +
      themes
        .map(
          ([key, label, range]) =>
            `<button class="themeItem ${key === shownTheme[0] ? 'selected' : ''}" data-act="pick" data-id="${key}"><img src="assets/thumbs/${key}.webp" alt="">${key === shownTheme[0] ? icon('check') : ''}<strong>${label}</strong><small>${range}</small><small class="effectLabel">${effectNames[key]}</small></button>`,
        )
        .join('') +
      '</div>' +
      btn('mode', dark ? 'Dùng giao diện sáng' : 'Dùng giao diện tối', dark ? 'sun' : 'moon', 'outline'),
  );
}
renderTheme();
let lastDay = themeForDate(),
  lastNight = midnightFestival();
function refreshDate() {
  const day = themeForDate(),
    night = midnightFestival();
  if (day === lastDay && night === lastNight) return;
  lastDay = day;
  lastNight = night;
  if (!demoTimer) renderTheme();
}
setInterval(refreshDate, 10000);
document.addEventListener('visibilitychange', refreshDate);
function adjustMotion() {
  effectsOn = !conserve() && read('ts_motion', true);
  endPreview();
  updateEffects();
}
prefersStill.addEventListener?.('change', adjustMotion);
navigator.connection?.addEventListener?.('change', adjustMotion);
window.addEventListener('storage', (e) => {
  if (e.key === 'ts_season') {
    endPreview();
    renderTheme();
  }
  if (e.key === 'ts_motion') {
    effectsOn = !conserve() && read('ts_motion', true);
    updateEffects();
  }
});
function menu(open) {
  $('#links').classList.toggle('open', open);
  $('.menu').setAttribute('aria-expanded', open);
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') menu(false);
});
function navUpdate() {
  const links = [...document.querySelectorAll('#links a[href^="#"]')].filter(
    (a) => a.hash && document.getElementById(a.hash.slice(1)),
  );
  if (!links.length) return;
  const active =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      ? links.at(-1)
      : links
          .filter((a) => document.getElementById(a.hash.slice(1))?.getBoundingClientRect().top < 150)
          .at(-1) || links[0];
  links.forEach((a) => a.classList.toggle('active', a === active));
}
window.addEventListener('scroll', navUpdate, { passive: true });
navUpdate();

// API công khai. Không gửi dữ liệu người mua hoặc nội dung danh sách hỏi giá.
async function api(action, body) {
  const review = ['getReviews', 'addReview'].includes(action);
  const url = (review && CONFIG.reviewsUrl) || CONFIG.apiUrl;
  if (!url || navigator.onLine === false) throw Error('Offline');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), body ? 12000 : 6500);
  try {
    const options = { signal: controller.signal, cache: 'no-store', credentials: 'omit' };
    if (body)
      Object.assign(options, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({ action, ...body }),
      });
    const res = await fetch(
      url + (body ? '' : (url.includes('?') ? '&' : '?') + 'action=' + action),
      options,
    );
    if (!res.ok) throw Error('HTTP ' + res.status);
    const data = await res.json();
    if (data?.ok !== true) throw Error('API');
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

let products = [],
  category = 'all',
  favOnly = false,
  syncing = false;
const find = (id) => products.find((p) => p.id === id);
const chosen = (id) => state.selected.find((c) => c.id === id);
const imageSrc = (s, alt = 'assets/img/pic1.jpeg') => {
  const url = String(s || '')
    .trim()
    .replace(/^img\//, 'assets/img/');
  return /^(https:\/\/|data:image\/(?:jpg|jpeg|png|webp|gif);base64,|assets\/img\/)/i.test(url) ? url : alt;
};
function unit(p) {
  const explicit = String(p.priceUnit || '')
    .replace(/^\s*\//, '')
    .trim();
  if (explicit) return explicit;
  return (
    String(p.unit || '')
      .trim()
      .match(/^(quả|hộp|thùng|bộ|set|kg|trái|túi)(?=\s|$)/i)?.[1] || 'kg'
  );
}
const stock = (p) =>
  p.stock == null || String(p.stock).trim() === '' || !Number.isFinite(+p.stock)
    ? Infinity
    : Math.max(0, Math.floor(+p.stock));
const desc = (p) => p.shortDesc || p.fullDesc || 'Nhắn vườn để hỏi về lứa bưởi đang thu hoạch.';
const validRows = (rows) =>
  listOf(rows).filter((p) => p?.id != null && String(p.id).trim() && String(p.name || '').trim());
function normalize(p, reference) {
  const fallback =
    DEFAULT_PRODUCTS.find((q) => q.id === p.id || norm(p.name) === norm(q.name)) ||
    DEFAULT_PRODUCTS.find((q) => q.category === p.category);
  let profile = p.profile;
  if (typeof profile === 'string') {
    try {
      profile = JSON.parse(profile);
    } catch {
      profile = null;
    }
  }
  return {
    ...p,
    id: String(p.id),
    name: String(p.name),
    reference,
    price: Number.isFinite(+p.price) && +p.price > 0 ? +p.price : 0,
    image: imageSrc(p.image, fallback?.image),
    profile: profile || {},
  };
}
function loadCatalog(rows, live = false) {
  const catalog = new Map();
  for (const p of validRows(rows)) catalog.set(String(p.id), normalize(p, !live));
  for (const p of DEFAULT_PRODUCTS) {
    if (!catalog.has(p.id) && ![...catalog.values()].some((o) => norm(o.name) === norm(p.name)))
      catalog.set(p.id, normalize(p, true));
  }
  products = [...catalog.values()];
  // Một lựa chọn từ danh mục dự phòng có thể có ID khác khi Sheet vừa tải xong.
  for (const item of [...state.selected]) {
    if (find(item.id)) continue;
    const match = products.find((p) => norm(p.name) === norm(item.name) && unit(p) === item.priceUnit);
    if (!match) continue;
    const other = chosen(match.id);
    if (other) {
      other.qty = amount(other.qty + item.qty);
      state.selected = state.selected.filter((c) => c !== item);
    } else item.id = match.id;
    save(stateKey, state);
  }
  render();
  if (dialog.open && $('#askLines')) refreshList();
  if (dialog.open && $('#tastePair'))
    comparison(...[...dialog.querySelectorAll('#tastePair select')].map((select) => select.value));
}
const price = (p) =>
  p.price
    ? `<div class="price">${money(p.price)}<small> / ${esc(unit(p))}</small>${p.reference ? '<small class="ref">Giá tham khảo</small>' : +p.originalPrice > p.price ? '<del>' + money(p.originalPrice) + '</del>' : ''}</div>`
    : '<div class="price">Hỏi giá</div>';
function badges() {
  const count = state.selected.length;
  $('#count').textContent = count;
  $('.shortlist').setAttribute('aria-label', 'Danh sách hỏi mua, ' + count + ' sản phẩm');
  $('#favs').hidden = !state.favorites.length;
  $('#favs').textContent = state.favorites.length;
}
function persist() {
  const ok = save(stateKey, state);
  badges();
  if (!ok) toast('Danh sách chỉ được giữ đến khi bạn đóng trang.');
}
function group(p) {
  const u = norm(unit(p));
  return u.includes('thung')
    ? 'box'
    : p.category === 'qua-bieu' || /hop|combo|set/.test(u)
      ? 'gift'
      : 'fruit';
}
function render() {
  badges();
  const filters = [
    ['all', 'Tất cả'],
    ['fruit', 'Bưởi tươi'],
    ['box', 'Thùng gia đình'],
    ['gift', 'Quà biếu & Combo'],
  ];
  $('#filters').innerHTML =
    filters
      .map(
        ([key, name]) =>
          `<button data-act="filter" aria-pressed="${category === key && !favOnly}" data-id="${key}" class="${category === key && !favOnly ? 'selected' : ''}">${name}</button>`,
      )
      .join('') + (favOnly ? '<button class="selected" data-act="favs">Yêu thích ×</button>' : '');
  const term = norm($('#search').value.trim());
  const list = products.filter(
    (p) =>
      (category === 'all' || category === group(p)) &&
      (!favOnly || state.favorites.includes(p.id)) &&
      norm(p.name + ' ' + (p.categoryLabel || '')).includes(term),
  );
  const sort = $('#sort').value;
  if (sort !== 'default')
    list.sort(
      (a, b) => Number(!a.price) - Number(!b.price) || (a.price - b.price) * (sort === 'asc' ? 1 : -1),
    );
  $('#products').innerHTML =
    list
      .map((p) => {
        const id = esc(p.id),
          liked = state.favorites.includes(p.id);
        const view = p.brix || Object.keys(p.profile).length ? 'Xem hương vị' : 'Xem chi tiết';
        const label = !stock(p)
          ? 'Tạm hết hàng'
          : p.reference
            ? p.categoryLabel || 'Tham khảo'
            : p.badge || 'Tại vườn';
        const bx = brixText(p);
        const summary = bx ? '<span class="bx">' + bx + '</span>' : '';
        const compare =
          group(p) === 'fruit'
            ? `<button data-act="compare" data-id="${id}" aria-label="So sánh vị của ${esc(p.name)}">So vị</button>`
            : '';
        return `<article class="product">
   <button class="picture" data-act="detail" data-id="${id}" aria-label="Chi tiết ${esc(p.name)}"><img loading="lazy" decoding="async" src="${esc(p.image)}" alt=""><span class="badge ${!stock(p) ? 'sold' : ''}">${esc(label)}</span></button>
   <button class="round like ${liked ? 'liked' : ''}" data-act="like" data-id="${id}" aria-pressed="${liked}" aria-label="Yêu thích ${esc(p.name)}">${icon('heart')}</button>
   <div class="info"><h3><button data-act="detail" data-id="${id}">${esc(p.name)}</button></h3><p>${esc(desc(p))}</p>
   <div class="tasteLinks"><button class="viewDetail" data-act="detail" data-id="${id}" aria-label="${view} của ${esc(p.name)}">${icon('citrus')}${summary}${view}</button>${compare}</div>
   <div class="row">${price(p)}${!stock(p) ? btn('notify', 'Báo khi có hàng', 'bell', '', p.id) : btn('quick', chosen(p.id) ? 'Đã chọn' : 'Chọn nhanh', chosen(p.id) ? 'check' : 'plus', '', p.id)}</div></div>
  </article>`;
      })
      .join('') || '<div class="empty">Không có sản phẩm phù hợp.' + btn('reset', 'Xem tất cả') + '</div>';
  if (category === 'all' && !favOnly && !term && list.length) {
    const panel = $('#picker').content.cloneNode(true);
    panel
      .querySelector('article')
      .classList.add('rest' + (list.length % 3), list.length % 2 ? 'odd' : 'even');
    panel.querySelectorAll('[data-i]').forEach((el) => (el.outerHTML = icon(el.dataset.i)));
    $('#products').append(panel);
  }
}
// So sánh đúng các trường có sẵn, không suy diễn số liệu bị khuyết.
const flavorLabels = [
  ['sweet', 'Ngọt đậm'],
  ['juicy', 'Mọng nước'],
  ['aroma', 'Thơm'],
  ['crisp', 'Giòn'],
];
function flavorScore(product, key) {
  const raw = product.profile?.[key];
  if (raw == null || String(raw).trim() === '' || !Number.isFinite(Number(raw))) return null;
  return Math.min(100, Math.max(0, Math.round(Number(raw))));
}
function brixText(product) {
  const n = Number(
    String(product.brix ?? '')
      .replace(',', '.')
      .replace(/\s*°?Bx$/i, ''),
  );
  return n > 0 && Number.isFinite(n) ? n.toLocaleString('vi-VN') + ' °Bx' : '';
}
function flavorCard(p, compare = false) {
  const bars = flavorLabels
    .map(([key, label]) => {
      const n = flavorScore(p, key);
      if (n === null)
        return compare
          ? `<div class="tasteBar absent"><span>${label}</span><small>Chưa có</small></div>`
          : '';
      return `<div class="tasteBar"><span>${label}</span><meter min="0" max="100" value="${n}" aria-label="${label}">${n}/100</meter><b>${n}</b></div>`;
    })
    .join('');
  const bx = brixText(p);
  if (!bars && !bx) return '';
  return `<section class="tasteCard"><div class="row"><strong>${compare ? 'Độ Brix' : 'Hương vị'}</strong>${bx ? '<span>' + bx + '</span>' : compare ? '<span>Chưa có</span>' : ''}</div>${bars}</section>`;
}
function comparison(startId, secondId) {
  const pool = products.filter((p) => group(p) === 'fruit');
  if (pool.length < 2) return quiz();
  const left = pool.find((p) => p.id === startId) || pool.find((p) => stock(p)) || pool[0];
  const right =
    pool.find((p) => p.id === secondId && p.id !== left.id) ||
    pool.find((p) => p.id !== left.id && stock(p)) ||
    pool.find((p) => p.id !== left.id);
  const picked = [left, right];
  const options = pool.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
  show(
    'So sánh vị bưởi',
    `<p class="compareIntro">Chọn hai loại để so độ ngọt, độ mọng, hương thơm và độ giòn trên thang 100.</p>
      <div id="tastePair">
        ${['trái', 'phải']
          .map(
            (side) => `<div class="fruitColumn">
          <label class="fruitChooser"><select aria-label="Loại bưởi bên ${side}">${options}</select>${icon('chevron-down')}</label>
          <div class="tasteResult"></div>
        </div>`,
          )
          .join('')}
      </div>
      <p class="muted">Độ Brix và hương vị có thể khác nhau theo lứa hái. Nhắn vườn để hỏi về lứa hiện tại.</p>`,
  );
  const cols = [...dialog.querySelectorAll('.fruitColumn')];
  function draw() {
    cols.forEach((col, i) => {
      const p = picked[i],
        select = col.querySelector('select');
      select.value = p.id;
      col.querySelector('.tasteResult').innerHTML = `<img src="${esc(p.image)}" alt="${esc(p.name)}">
         <h3>${esc(p.name)}</h3>
         ${flavorCard(p, true)}
         ${price(p)}
         ${!stock(p) ? btn('notify', 'Báo khi có hàng', 'bell', '', p.id) : btn('take', 'Hỏi mua', 'message-circle', '', p.id)}`;
    });
  }
  cols.forEach((col, i) => {
    col.querySelector('select').onchange = (e) => {
      const next = pool.find((p) => p.id === e.target.value);
      if (!next) return;
      if (picked[1 - i].id === next.id) picked[1 - i] = picked[i];
      picked[i] = next;
      draw();
    };
  });
  draw();
}

function qty(p, n) {
  return `<div class="qty" role="group" aria-label="Số lượng ${esc(p.name)}">${circle('minus', 'minus', 'Giảm số lượng', p.id)}<input inputmode="numeric" type="number" min="1" max="999" step="1" value="${n}" aria-label="Số ${esc(unit(p))} muốn hỏi" data-amount="${esc(p.id)}">${circle('plus', 'plus', 'Tăng số lượng', p.id)}</div>`;
}
const amount = (n) => Math.min(999, Math.max(1, Math.floor(Number(n) || 1)));
function detail(p) {
  const n = chosen(p.id)?.qty || 1;
  show(
    p.name,
    `<div class="productDetail">
  <div class="productView">
    <button type="button" id="fruitLens" aria-pressed="false">
      <img src="${esc(p.image)}" alt="${esc(p.name)}">
      <span>${icon('search')}Xem cận cảnh</span>
    </button>
    ${p.storage ? '<p class="storageNote">' + icon('leaf') + esc(p.storage) + '</p>' : ''}
  </div>
  <div class="stack description">
    <div class="row">${price(p)}<small>${esc(p.unit)}</small></div>
 ${!p.reference && Number.isFinite(stock(p)) ? '<small>' + (stock(p) ? 'Còn ' + stock(p) + ' ' + esc(unit(p)) : 'Tạm hết hàng') + '</small>' : ''}
 <p>${esc(p.fullDesc || desc(p))}</p>${flavorCard(p)}
 ${
   stock(p)
     ? `<div class="row"><span>Số lượng (${esc(unit(p))})</span>${qty(p, n)}</div>
 <p class="muted" id="detailTotal" aria-live="polite"></p>
 ${btn('quick', 'Chọn & nhắn hỏi mua', 'message-circle', '', p.id)}`
     : btn('notify', 'Báo khi có hàng', 'bell', '', p.id)
 }
 </div></div>`,
  );
  const lens = $('#fruitLens');
  let dragged = false,
    from = null;
  function pointAt(e) {
    const rect = lens.getBoundingClientRect();
    const limit = (n) => Math.max(0, Math.min(100, n * 100)) + '%';
    lens.style.setProperty('--picture-x', limit((e.clientX - rect.left) / rect.width));
    lens.style.setProperty('--picture-y', limit((e.clientY - rect.top) / rect.height));
  }
  lens.onpointerdown = (e) => {
    dragged = false;
    from = [e.clientX, e.clientY];
    if (lens.matches('[aria-pressed=true]')) lens.setPointerCapture(e.pointerId);
  };
  lens.onpointermove = (e) => {
    if (lens.matches('[aria-pressed=false]')) return;
    if (e.buttons && from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 7) dragged = true;
    pointAt(e);
  };
  lens.onclick = (e) => {
    if (dragged && e.detail) return;
    const zoom = lens.getAttribute('aria-pressed') === 'false';
    if (e.detail) pointAt(e);
    else {
      lens.style.removeProperty('--picture-x');
      lens.style.removeProperty('--picture-y');
    }
    lens.setAttribute('aria-pressed', zoom);
    lens.querySelector('span').innerHTML = zoom
      ? icon('minus') + 'Thu nhỏ ảnh'
      : icon('search') + 'Xem cận cảnh';
  };

  if (stock(p)) updateDetail();
}
function updateDetail() {
  const input = dialog.querySelector('[data-amount]'),
    p = find(input.dataset.amount);
  const n = amount(input.value);
  $('#detailTotal').textContent =
    (p?.price ? 'Tạm tính ' + money(n * p.price) + ' · Chưa gồm phí ship.' : 'Nhắn vườn để hỏi giá.') +
    (p && n > stock(p) ? ' Số lượng vượt tồn kho, vui lòng hỏi thêm ngày cắt.' : '');
}
function pick(p, n, use) {
  if (!stock(p)) return notifyStock(p);
  const entry = { id: p.id, qty: amount(n), name: p.name, price: p.price, priceUnit: unit(p) };
  const current = chosen(p.id);
  if (current) Object.assign(current, entry);
  else state.selected.push(entry);
  if (use) state.use = use;
  else if (state.selected.length === 1 && !current)
    state.use = group(p) === 'gift' ? 'Biếu tặng' : 'Ăn gia đình';
  persist();
  openList();
  render();
}
function rowsForInquiry() {
  return state.selected.map((c) => {
    const current = find(c.id);
    const p = current || { ...c, reference: true, price: 0, image: 'assets/img/pic1.jpeg' };
    const mismatch = c.priceUnit !== unit(p);
    const note = mismatch
      ? 'Đơn vị bán đã thay đổi. Hãy hỏi vườn để quy đổi.'
      : !stock(p)
        ? 'Tạm hết, hỏi lịch có hàng'
        : c.qty > stock(p)
          ? 'Vượt tồn kho, cần xác nhận'
          : p.reference
            ? 'Giá tham khảo'
            : '';
    const value = mismatch || !stock(p) || !p.price ? null : Math.round(c.qty * p.price);
    return { p, n: c.qty, u: c.priceUnit, note, value };
  });
}
function totalText(rows) {
  const known = rows.filter((r) => r.value !== null);
  if (!known.length) return 'Chờ vườn báo giá';
  return (
    money(known.reduce((sum, r) => sum + r.value, 0)) +
    (known.length < rows.length ? ' (các loại đã có giá)' : '')
  );
}
function messageFor(rows, use, note) {
  return [
    'Chào vườn Tuấn Sơn, mình muốn hỏi mua bưởi để ' + use.toLowerCase() + '.',
    ...rows.map(
      ({ p, n, u, value, note }, i) =>
        `${i + 1}. ${p.name} × ${n} ${u} — ${value === null ? 'xin báo giá' : money(value)}${note ? ' (' + note.toLowerCase() + ')' : ''}`,
    ),
    'Tạm tính: ' + totalText(rows) + ', chưa gồm phí ship.',
    note.trim() ? 'Ghi chú: ' + note.trim() : '',
    'Vườn xác nhận giúp mình số lượng, giá chính xác, phí ship và ngày giao nhé. Cảm ơn vườn!',
  ]
    .filter(Boolean)
    .join('\n');
}
function contactControls() {
  return `<label>Lời nhắn soạn sẵn<textarea id="msg" rows="4" readonly aria-describedby="msgHelp"></textarea></label>
 <p id="msgHelp" class="muted">Chọn kênh để sao chép lời nhắn, sau đó dán và gửi cho vườn. Vườn chỉ nhận tin khi bạn gửi.</p>
 <div class="sendGrid">
  ${btn('zalo', 'Nhắn Zalo', 'message-circle', 'zalo')}
  ${btn('facebook', 'Nhắn Facebook', '', 'facebook')}
  ${btn('copy', 'Sao chép lời nhắn', 'copy', 'outline')}
  <a class="btn outline" href="${linkFor.phone}">${icon('phone')}Gọi ngay</a>
 </div>
 <div id="copyHelp" role="status" hidden></div>`;
}
function refreshList() {
  const rows = rowsForInquiry();
  $('#askLines').innerHTML = rows
    .map(
      ({ p, n, u, note, value }) => `<div class="askLine">
  <img src="${esc(p.image)}" alt=""><div><strong>${esc(p.name)}</strong>
   <small>${value === null ? 'Hỏi giá' : money(p.price) + ' / ' + esc(u)}${note ? ' · ' + note : ''}</small>
   <div class="lineQty">${qty({ ...p, priceUnit: u }, n)}<span>${esc(u)}</span></div>
  </div>${circle('remove', 'trash-2', 'Bỏ ' + p.name, p.id)}</div>`,
    )
    .join('');
  updateMessage();
}
let extraNote = '';
function updateMessage() {
  const rows = rowsForInquiry();
  $('#askingTotal').textContent = totalText(rows);
  $('#msg').value = messageFor(rows, state.use, extraNote);
  $('#copyHelp').hidden = true;
}
function openList() {
  if (!state.selected.length)
    return show(
      'Danh sách hỏi mua',
      '<p>Bạn chưa chọn loại bưởi nào. Chọn nhanh từ danh mục hoặc để vườn gợi ý theo khẩu vị.</p>' +
        btn('shop', 'Xem các loại bưởi', 'leaf') +
        btn('quiz', 'Chọn theo khẩu vị', 'sprout', 'outline'),
    );
  show(
    'Danh sách hỏi mua',
    `<div id="askLines" role="region" aria-label="Các loại bưởi đã chọn"></div>
 <button class="moreFruit" data-act="shop">${icon('plus')}Chọn thêm loại khác</button>
 <div class="estimate"><div class="row"><b>Tạm tính</b><strong id="askingTotal" aria-live="polite"></strong></div><small>Chưa gồm phí ship, vườn sẽ báo giá chính xác qua tin nhắn.</small></div>
 <div class="useGrid"><label>Dịp dùng<select id="useFor"><option>Ăn gia đình</option><option>Biếu tặng</option></select></label>
 <label>Ghi chú (tùy chọn)<input id="extraNote" maxlength="260" placeholder="Ví dụ, cần nhận thứ Bảy"></label></div>
 ${contactControls()}`,
  );
  $('#useFor').value = state.use;
  $('#extraNote').value = extraNote;
  $('#useFor').onchange = (e) => {
    state.use = e.target.value;
    persist();
    updateMessage();
  };
  $('#extraNote').oninput = (e) => {
    extraNote = e.target.value;
    updateMessage();
  };
  refreshList();
}
function changeAmount(input, n, commit) {
  const count = amount(n);
  if (commit) input.value = count;
  if ($('#detailTotal')) return updateDetail();
  const item = chosen(input.dataset.amount);
  if (!item) return;
  item.qty = count;
  persist();
  if (commit) {
    const line = input.closest('.askLine');
    const row = rowsForInquiry().find((r) => r.p.id === item.id);
    if (line)
      line.querySelector('small').textContent =
        (row.value !== null ? money(row.p.price) + ' / ' + item.priceUnit : 'Hỏi giá') +
        (row.note ? ' · ' + row.note : '');
  }
  updateMessage();
}
dialog.addEventListener('input', (e) => {
  if (e.target.matches('[data-amount]')) changeAmount(e.target, e.target.value, false);
});
dialog.addEventListener('change', (e) => {
  if (e.target.matches('[data-amount]')) changeAmount(e.target, e.target.value, true);
});
function contact(title, text) {
  show(title, contactControls());
  $('#msg').readOnly = false;
  $('#msg').value = text;
}
async function copyMessage(channel) {
  const field = $('#msg'),
    value = field.value.trim(),
    help = $('#copyHelp');
  if (!value) {
    field.focus();
    return toast('Hãy nhập lời nhắn trước khi sao chép.');
  }
  const name = channel === 'zalo' ? 'Zalo' : 'Facebook';
  try {
    if (!navigator.clipboard?.writeText) throw Error('No clipboard');
    await navigator.clipboard.writeText(value);
  } catch {
    if (!field.isConnected || !dialog.open) return;
    field.focus();
    field.select();
    field.setSelectionRange(0, field.value.length);
    help.hidden = false;
    help.innerHTML =
      'Trình duyệt chưa cho phép sao chép. Nhấn Ctrl+C, ⌘C hoặc chạm giữ phần chữ đã chọn và chọn Sao chép.' +
      (channel
        ? `<a class="btn" href="${linkFor[channel]}" target="_blank" rel="noopener noreferrer">Mở ${name} sau khi sao chép</a>`
        : '');
    toast('Hãy sao chép thủ công phần lời nhắn đã chọn.');
    return;
  }
  if (!field.isConnected || !dialog.open) return;
  help.hidden = true;
  toast(channel ? 'Đã sao chép. Hãy dán và gửi tin trên ' + name + '.' : 'Đã sao chép lời nhắn.');
  if (channel) {
    // Để khách kịp đọc thông báo trước khi mở ứng dụng nhắn tin.
    await new Promise((resolve) => setTimeout(resolve, 480));
    if (!field.isConnected || !dialog.open) return;
    const tab = window.open('about:blank', '_blank');
    if (tab) {
      tab.opener = null;
      tab.location.replace(linkFor[channel]);
    } else {
      location.assign(linkFor[channel]);
    }
  }
}
// Liên hệ nổi và liên kết cuối trang cũng dùng danh sách hiện tại, nếu có.
document.querySelectorAll('a[data-channel="zalo"],a[data-channel="facebook"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    if (state.selected.length) openList();
    else
      contact(
        'Nhắn vườn Tuấn Sơn',
        'Chào vườn Tuấn Sơn, mình muốn hỏi loại bưởi đang có, giá tại vườn và lịch giao dự kiến. Vườn tư vấn giúp mình nhé!',
      );
    copyMessage(a.dataset.channel);
  });
});
function notifyStock(p) {
  contact(
    'Báo khi có hàng',
    'Chào vườn Tuấn Sơn, khi ' +
      (p?.name || 'lứa bưởi mới') +
      ' có hàng, vườn nhắn mình giá và lịch cắt sớm nhất nhé. Cảm ơn vườn!',
  );
}
const packs = [
  [
    'shopping-basket',
    'Gia đình nhỏ',
    'Combo 5 kg',
    'Mình muốn hỏi combo 5 kg ăn gia đình. Vườn tư vấn loại dễ ăn và số quả giúp mình nhé.',
  ],
  [
    'package',
    'Thùng gia đình',
    'Combo 10 kg',
    'Mình muốn hỏi thùng 10 kg ăn gia đình. Vườn tư vấn cách chọn quả và bảo quản giúp mình nhé.',
  ],
  [
    'gift',
    'Hộp quà biếu',
    'Chọn quả đẹp, kèm thiệp',
    'Mình muốn mua bưởi biếu tặng. Vườn gửi mình các mẫu hộp quà, số quả và lựa chọn thiệp nhé.',
  ],
  [
    'truck',
    'Đặt sỉ, công ty',
    'Từ 30 kg trở lên',
    'Mình muốn hỏi mua sỉ từ 30 kg. Vườn gửi giúp mình bảng giá theo số lượng và quy cách đóng thùng.',
  ],
];
$('.packs').innerHTML = packs
  .map(
    ([i, t, s], j) =>
      `<button class="pack" data-act="pack" data-id="${j}"><img loading="lazy" src="assets/img/${['pic1.jpeg', 'pic5.jpeg', 'pic6.jpeg', 'hai-buoi.webp'][j]}" alt=""><span class="packCopy"><strong>${t}</strong><small>${s}</small></span>${icon('message-circle')}</button>`,
  )
  .join('');
function pack(j) {
  contact(
    packs[j][1],
    'Chào vườn Tuấn Sơn! ' +
      packs[j][3] +
      '\nVườn cho mình xin báo giá, phí ship và lịch giao dự kiến. Cảm ơn vườn!',
  );
}

// Trắc nghiệm hoạt động ngoại tuyến. AI là gợi ý bổ sung, luôn có đường nhắn vườn.
function quiz() {
  show(
    'Chọn bưởi theo khẩu vị',
    `<label>Bạn mua bưởi để<select id="occasion"><option>Ăn gia đình</option><option>Biếu tặng</option><option>Ăn thử lần đầu</option></select></label>
 <label>Bạn thích vị nào?<select id="taste"><option>Ngọt đậm, thơm nồng</option><option>Ngọt thanh, giòn mọng</option><option>Chua ngọt dịu nhẹ</option></select></label>
 <div id="result" class="stack"></div>
 ${CONFIG.ai ? '<hr><label>Muốn tư vấn kỹ hơn?<input id="question" maxlength="300" placeholder="Ví dụ, mua cho 4 người, dưới 200.000đ"></label>' + btn('ai', 'Hỏi AI tư vấn', 'message-circle', 'outline') + '<p class="muted" id="aiStatus" role="status"></p>' : ''}`,
  );
  $('#occasion').onchange = $('#taste').onchange = () => recommend();
  recommend();
}
function recommend(ai) {
  const gift = $('#occasion').selectedIndex,
    taste = $('#taste').selectedIndex;
  const match =
    gift === 1 ? /hop qua|qua bieu/ : gift === 2 ? /combo/ : [/dien|tan lac/, /da xanh/, /nam roi/][taste];
  const options = products.filter((p) => stock(p));
  const p =
    options.find((p) => p.id === String(ai?.productId)) ||
    options.find((p) => match.test(norm(p.name))) ||
    options[0] ||
    products[0];
  if (!p) return;
  $('#result').innerHTML =
    `<div class="item"><img src="${esc(p.image)}" alt=""><div><strong>${esc(p.name)}</strong><small>${esc((ai?.productId === p.id && ai?.reason) || desc(p))}</small></div></div>
 ${btn(stock(p) ? 'suggest' : 'notify', stock(p) ? 'Nhắn hỏi loại này' : 'Báo khi có hàng', 'message-circle', '', p.id)}`;
}
async function advise(button) {
  const target = $('#aiStatus');
  button.disabled = true;
  target.textContent = 'Đang tìm loại bưởi phù hợp…';
  const question = $('#question').value,
    occasion = $('#occasion').value,
    taste = $('#taste').value;
  try {
    const { ai } = await api('askAI', { question, occasion, taste });
    if (!find(String(ai?.productId))) throw Error('No match');
    if (target.isConnected && $('#occasion').value === occasion && $('#taste').value === taste) {
      recommend(ai);
      target.textContent = 'Đã cập nhật gợi ý từ AI.';
    } else target.textContent = '';
  } catch {
    target.textContent = 'AI chưa phản hồi. Bạn vẫn có thể nhắn vườn theo gợi ý ở trên.';
  } finally {
    button.disabled = false;
  }
}

// Danh sách đã duyệt và bản chờ gửi được lưu riêng, không trộn dữ liệu cục bộ vào nhận xét công khai.
const isApproved = (r) => r?.approved === true || String(r?.approved).toLowerCase() === 'true';
let reviews = listOf(read(approvedKey, [])).filter(isApproved);
let pending = listOf(read(pendingKey, [])).filter((r) => r?.id && r?.name && r?.comment);
let reviewBusy = false;
function renderReviews(info = '') {
  $('#reviews').innerHTML = reviews
    .filter(isApproved)
    .map((r) => {
      const n = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5)));
      return `<article><div class="row"><strong>${esc(r.name)}</strong><span aria-label="${n} trên 5 sao" class="rating">${'★'.repeat(n)}</span></div><p>${esc(r.comment)}</p></article>`;
    })
    .join('');
  $('#reviewNotice').innerHTML =
    (info ? '<p>' + esc(info) + '</p>' : '') +
    (pending.length
      ? `<div class="reviewPending"><span>${pending.length} đánh giá trên máy này chưa được xác nhận gửi.</span>${btn('retryReviews', 'Gửi lại', 'refresh-ccw', 'outline')}</div>`
      : '');
}
function review() {
  show(
    'Viết đánh giá',
    `<form id="review" class="stack">
 <label>Tên hiển thị<input name="name" required maxlength="64" autocomplete="nickname"></label>
 <label>Đánh giá<select name="rating">${[5, 4, 3, 2, 1].map((n) => '<option value="' + n + '">' + n + ' sao</option>').join('')}</select></label>
 <label>Nhận xét<textarea name="comment" required maxlength="1000" rows="4" placeholder="Bạn thấy vị bưởi và cách đóng gói thế nào?"></textarea></label>
 <p class="muted">Đánh giá chỉ hiện sau khi vườn duyệt. Hãy tránh ghi số điện thoại hoặc địa chỉ trong nhận xét.</p>
 <button class="btn" type="submit">Gửi đánh giá</button></form>`,
  );
  $('#review').onsubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (reviewBusy) return toast('Vui lòng đợi gửi xong đánh giá trước.');
    const values = Object.fromEntries(new FormData(form));
    const name = values.name.trim(),
      comment = values.comment.trim();
    if (!name || !comment) return toast('Hãy nhập tên và lời nhận xét.');
    const id =
      globalThis.crypto?.randomUUID?.() ||
      Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    const item = { id, name, comment, rating: Number(values.rating) };
    pending.push(item);
    const kept = save(pendingKey, pending);
    const submit = form.querySelector('button');
    submit.disabled = true;
    submit.textContent = 'Đang gửi…';
    const ok = await submitReviews([item]);
    if (ok || kept) {
      if (dialog.open && form.isConnected) {
        dialog.addEventListener(
          'close',
          () =>
            toast(
              ok
                ? 'Vườn đã nhận đánh giá và sẽ duyệt trước khi đăng.'
                : 'Đã lưu đánh giá trên máy này. Hãy chọn Gửi lại khi có mạng.',
            ),
          { once: true },
        );
        dialog.close();
      }
    } else {
      submit.disabled = false;
      submit.textContent = 'Gửi lại đánh giá';
      pending = pending.filter((r) => r.id !== id);
      renderReviews();
      toast('Chưa gửi được và không thể lưu trên máy. Hãy giữ nội dung để thử lại.');
    }
  };
}
async function submitReviews(items) {
  if (reviewBusy) return false;
  reviewBusy = true;
  let failed = false;
  try {
    for (const { id, name, comment, rating } of items) {
      const reply = await api('addReview', { review: { id, name, comment, rating } });
      if (reply.received !== true || reply.id !== id) throw Error('Unconfirmed review');
      pending = pending.filter((r) => r.id !== id);
      save(pendingKey, pending);
    }
  } catch {
    failed = true;
  } finally {
    reviewBusy = false;
  }
  const info = failed
    ? 'Chưa có xác nhận từ vườn. Hãy gửi lại khi có mạng.'
    : 'Cảm ơn bạn! Đánh giá đã gửi và đang chờ vườn duyệt.';
  renderReviews(info);
  return !failed;
}
async function getReviews() {
  try {
    const data = await api('getReviews');
    if (!Array.isArray(data.reviews)) throw Error();
    reviews = data.reviews.filter(isApproved);
    save(approvedKey, reviews);
    renderReviews(reviews.length ? '' : 'Chưa có đánh giá được duyệt. Mời bạn chia sẻ trải nghiệm.');
  } catch {
    renderReviews(
      reviews.length
        ? 'Đang hiển thị các đánh giá đã duyệt lưu trên máy.'
        : 'Bạn đã thử bưởi của vườn? Hãy chia sẻ cảm nhận về hương vị và cách đóng gói.',
    );
  }
}
let feedback = [];
function gallery(items) {
  feedback = listOf(items).filter(
    (i) =>
      imageSrc(i?.image, '') &&
      !CONFIG.hiddenPhotoIds.includes(String(i.id)) &&
      (i.approved == null || isApproved(i)),
  );
  save(savedPhotos, feedback);
  $('#khach-khen').hidden = !feedback.length;
  $('#gallery').innerHTML = feedback
    .map(
      (i, n) =>
        `<button data-act="zoom" data-id="${n}"><img src="${esc(imageSrc(i.image))}" alt="${esc(i.caption || 'Ảnh khách hàng')}" loading="lazy"></button>`,
    )
    .join('');
}
async function sync() {
  if (syncing) return;
  syncing = true;
  try {
    const rows = validRows((await api('getProducts')).products);
    if (!rows.length) throw Error('Empty');
    loadCatalog(rows, true);
    save(productKey, rows);
    $('#status').innerHTML = icon('circle-check') + ' Đã cập nhật từ vườn';
  } catch {
    $('#status').innerHTML = 'Giá tham khảo. <button class="retry" data-act="sync">Thử lại</button>';
  } finally {
    syncing = false;
  }
}
function refreshData() {
  sync();
  getReviews();
  api('getFeedback')
    .then(({ feedback }) => {
      if (Array.isArray(feedback)) gallery(feedback);
    })
    .catch(() => {});
}

// Khung video dùng ảnh sẵn có cho đến khi chủ vườn cung cấp video.
function setupMedia() {
  const host = $('#orchardMedia'),
    play = $('#playOrchard');
  const youtube = /^[A-Za-z0-9_-]{11}$/.test(CONFIG.youtubeId);
  if (!CONFIG.videoMp4 && !youtube) return;
  const poster = host.querySelector('img');
  poster.src = CONFIG.poster;
  play.hidden = false;
  play.onclick = () => {
    const media = document.createElement(CONFIG.videoMp4 ? 'video' : 'iframe');
    if (CONFIG.videoMp4) {
      media.controls = true;
      media.playsInline = true;
      media.preload = 'none';
      media.poster = CONFIG.poster;
      media.setAttribute('aria-label', 'Thu hoạch và bổ bưởi tại vườn Tuấn Sơn');
      media.src = CONFIG.videoMp4;
      if (CONFIG.captions) {
        const track = document.createElement('track');
        track.kind = 'captions';
        track.srclang = 'vi';
        track.label = 'Tiếng Việt';
        track.src = CONFIG.captions;
        track.default = true;
        media.append(track);
      }
      media.onerror = () => {
        host.replaceChildren(poster, play);
        toast('Chưa tải được video, hãy thử lại sau.');
      };
    } else {
      media.title = 'Video nhà vườn Tuấn Sơn';
      media.allowFullscreen = true;
      media.allow = 'autoplay; encrypted-media; picture-in-picture';
      media.src = 'https://www.youtube-nocookie.com/embed/' + CONFIG.youtubeId + '?autoplay=1';
    }
    host.replaceChildren(media);
    if (CONFIG.videoMp4) media.play().catch(() => {});
  };
}

function shop() {
  if (dialog.open) dialog.close();
  $('#san-pham').scrollIntoView({ block: 'start' });
}
function resetFilters() {
  favOnly = false;
  category = 'all';
  $('#search').value = '';
  render();
}
document.addEventListener('click', (event) => {
  const b = event.target.closest('[data-act]'),
    act = b?.dataset.act,
    id = b?.dataset.id;
  if (act !== 'menu') menu(false);
  if (!act) return;
  const sourceProduct = DEFAULT_PRODUCTS.find((item) => item.id === id);
  const p = find(id) || (sourceProduct && products.find((q) => norm(q.name) === norm(sourceProduct.name)));
  const actions = {
    menu: () => menu(!$('#links').classList.contains('open')),
    close: () => dialog.close(),
    themes: themePicker,
    preview: previewEve,
    motion: toggleEffects,
    mode: () => {
      state.theme = document.documentElement.classList.toggle('dark') ? 'dark' : 'light';
      persist();
      dialog.close();
    },
    auto: () => chooseTheme(''),
    pick: () => chooseTheme(id),
    scene: () => {
      if (demoTimer) endPreview();
      setScene(id);
    },
    garden: () =>
      contact(
        'Hỏi chuyện nhà vườn',
        'Chào vườn Tuấn Sơn! Vườn cho mình hỏi lứa bưởi hiện tại có vị như thế nào và nên ăn ngay hay để thêm vài ngày cho ngon ạ?',
      ),
    compare: () => comparison(id),
    take: () => (p ? pick(p, chosen(p.id)?.qty || 1) : quiz()),
    filter: () => {
      category = id;
      favOnly = false;
      render();
      $('#filters .selected')?.focus({ preventScroll: true });
    },
    reset: resetFilters,
    favs: () => {
      favOnly = !favOnly;
      category = 'all';
      $('#search').value = '';
      render();
      shop();
    },
    like: () => {
      state.favorites = state.favorites.includes(id)
        ? state.favorites.filter((x) => x !== id)
        : [...state.favorites, id];
      persist();
      render();
      [...document.querySelectorAll('.like')]
        .find((el) => el.dataset.id === id)
        ?.focus({ preventScroll: true });
    },
    detail: () => p && detail(p),
    quick: () =>
      p
        ? pick(p, dialog.open ? dialog.querySelector('[data-amount]')?.value : chosen(id)?.qty || 1)
        : toast('Hãy chọn lại sản phẩm trong danh mục.'),
    plus: () => adjust(1),
    minus: () => adjust(-1),
    list: openList,
    shop,
    remove: () => {
      state.selected = state.selected.filter((c) => c.id !== id);
      persist();
      render();
      if (state.selected.length) {
        refreshList();
        $('#askLines input')?.focus();
      } else {
        extraNote = '';
        openList();
      }
    },
    notify: () => notifyStock(p),
    pack: () => pack(Number(id)),
    quiz,
    ai: () => advise(b),
    suggest: () => {
      if (!p) return recommend();
      extraNote =
        'Mình thích vị ' +
        $('#taste').value.toLowerCase() +
        '.' +
        ($('#occasion').selectedIndex === 2 ? ' Mình muốn ăn thử lần đầu.' : '');
      pick(p, chosen(id)?.qty || 1, $('#occasion').selectedIndex === 1 ? 'Biếu tặng' : 'Ăn gia đình');
    },
    copy: () => copyMessage(),
    zalo: () => copyMessage('zalo'),
    facebook: () => copyMessage('facebook'),
    review,
    retryReviews: async () => {
      b.disabled = true;
      await submitReviews([...pending]);
      b.disabled = false;
    },
    zoom: () =>
      show(
        feedback[id].caption || 'Ảnh khách hàng',
        '<img src="' + esc(imageSrc(feedback[id].image)) + '" alt="Ảnh khách hàng">',
      ),
    sync: refreshData,
  };
  function adjust(delta) {
    const input = b.closest('.qty').querySelector('input');
    changeAmount(input, Number(input.value) + delta, true);
  }
  if (Object.hasOwn(actions, act)) actions[act]();
});
$('#search').oninput = render;
$('#sort').onchange = render;
document.addEventListener(
  'error',
  (e) => {
    if (e.target.tagName === 'IMG' && !e.target.dataset.fallback) {
      e.target.dataset.fallback = 'true';
      e.target.src = 'assets/img/pic1.jpeg';
    }
  },
  true,
);
loadCatalog(read(productKey, []));
gallery(read(savedPhotos, []));
renderReviews();
setupMedia();
window.addEventListener('online', refreshData);
window.addEventListener('offline', () => {
  $('#status').textContent = 'Ngoại tuyến · Giá tham khảo';
});
refreshData();
// Keep the garden reachable while browsing products.
(() => {
  const wrap = $('#floatingContactWrap'),
    trigger = $('#contactFabBtn'),
    popover = $('#contactMenuPopover');
  // Chừa chỗ cho nút hỏi mua, thanh lọc và nút xem 3D khi chúng ở sát đáy màn hình.
  const targets =
    '.info .btn, .sort, .chips button, .assurances > *, .slider #viewFruit, .fruitBar, .ctas .btn, .feature .btn, #danh-gia button, .contact a, .packCopy, .tasteLinks button, .gardenAddress';
  const nearby = new Set();
  let watcher, frame;
  function adjustDock() {
    frame = 0;
    if (!popover.hidden) return;
    const { right, bottom } = wrap.getBoundingClientRect();
    const box = trigger.getBoundingClientRect();
    const avoid = [...nearby].filter((el) => el.isConnected).map((el) => el.getBoundingClientRect());
    const blocked = (lift, width) =>
      avoid.some(
        (r) =>
          r.right > right - width - 6 &&
          r.left < right &&
          r.top < bottom - lift + 5 &&
          r.bottom > bottom - lift - box.height - 5,
      );
    const compact = blocked(0, innerWidth <= 780 ? 111 : 126);
    let lift = 0;
    if (compact && blocked(0, box.height)) {
      lift = [66, 106, 146, 184, 218, 252].find((n) => !blocked(n, box.height)) || 0;
    }
    wrap.classList.toggle('compact', compact);
    trigger.style.setProperty('--raise', -lift + 'px');
  }
  function queueDock() {
    if (!frame) frame = requestAnimationFrame(adjustDock);
  }
  function watchControls() {
    if (!('IntersectionObserver' in window)) return;
    watcher?.disconnect();
    nearby.clear();
    const top = Math.max(0, innerHeight - 332),
      left = Math.max(0, innerWidth - 170);
    watcher = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) nearby.add(e.target);
          else nearby.delete(e.target);
        }
        queueDock();
      },
      { rootMargin: `-${top}px 0px 0px -${left}px` },
    );
    document.querySelectorAll(targets).forEach((el) => watcher.observe(el));
  }
  new MutationObserver(watchControls).observe($('#products'), { childList: true });
  window.addEventListener('resize', watchControls);
  window.addEventListener('scroll', queueDock, { passive: true });
  watchControls();

  function toggle(open, restore = false) {
    if (!open) queueDock();
    popover.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    if (restore) trigger.focus({ preventScroll: true });
  }
  trigger.onclick = () => toggle(popover.hidden);
  popover.querySelector('button').onclick = () => toggle(false, true);
  popover.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggle(false, true)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !popover.hidden) {
      e.preventDefault();
      toggle(false, true);
    }
  });
  for (const event of ['pointerdown', 'focusin'])
    document.addEventListener(event, (e) => {
      if (!popover.hidden && !wrap.contains(e.target)) toggle(false);
    });
})();
// Keep native cursor semantics. A short, non-interactive layer follows pointer motion.
(() => {
  const hero = $('.hero'),
    layer = $('#cursorLeaves'),
    halo = $('.gardenLight');
  let lastX = -1,
    lastY = -1,
    lastTime = -100,
    sequence = 0,
    card = null;
  function scatter(x, y, burst = false) {
    if (!effectsOn || dialog.open || !Element.prototype.animate) return;
    const count = burst ? 7 : 1;
    for (let i = 0; i < count && layer.childElementCount < 24; i++) {
      const a = burst ? ((i + 0.2) * Math.PI * 2) / count : Math.random() * Math.PI * 2;
      const r = burst ? 19 + Math.random() * 26 : 6 + Math.random() * 11;
      const leaf = burst ? i % 3 === 1 : sequence++ % 5 === 0;
      const part = document.createElement('i');
      part.className = leaf ? 'pLeaf' : 'pDew';
      part.style.left = x + 'px';
      part.style.top = y + 'px';
      const degree = Math.random() * 190;
      layer.append(part);
      const offsetX = Math.cos(a) * r,
        offsetY = Math.sin(a) * r + (burst ? 0 : 12);
      const anim = part.animate(
        [
          { opacity: 0, transform: 'translate(-50%,-50%) rotate(' + degree + 'deg) scale(.35)' },
          { opacity: leaf ? 0.92 : 0.88, offset: 0.16 },
          {
            opacity: 0,
            transform:
              'translate(' +
              offsetX +
              'px,' +
              offsetY +
              'px) rotate(' +
              (degree + 100) +
              'deg) scale(' +
              (leaf ? 0.94 : 0.4) +
              ')',
          },
        ],
        { duration: leaf ? 660 : 440, easing: 'ease-out' },
      );
      anim.onfinish = anim.oncancel = () => part.remove();
    }
  }
  function reset() {
    halo.style.opacity = '0';
    if (card) {
      for (const k of ['--leanX', '--leanY', '--reflectX', '--reflectY']) card.style.removeProperty(k);
      card = null;
    }
  }
  document.addEventListener(
    'pointermove',
    (e) => {
      if (!effectsOn || e.pointerType === 'touch' || dialog.open || e.buttons) {
        reset();
        return;
      }
      const x = e.clientX,
        y = e.clientY;
      const tile = e.target.closest('.product');
      if (tile !== card) {
        reset();
        card = tile;
      }
      if (hero.contains(e.target)) {
        const r = hero.getBoundingClientRect();
        halo.style.transform = 'translate3d(' + (x - r.left) + 'px,' + (y - r.top) + 'px,0)';
        halo.style.opacity = '1';
      } else halo.style.opacity = '0';
      if (card) {
        const b = card.getBoundingClientRect(),
          dx = (x - b.left) / b.width,
          dy = (y - b.top) / b.height;
        card.style.setProperty('--leanX', (dy - 0.5) * -5 + 'deg');
        card.style.setProperty('--leanY', (dx - 0.5) * 6 + 'deg');
        card.style.setProperty('--reflectX', dx * 100 + '%');
        card.style.setProperty('--reflectY', dy * 100 + '%');
      }
      if (e.target.closest('input,textarea,select,header,button,a,label,summary')) return;
      if (e.timeStamp - lastTime >= 34 && Math.hypot(x - lastX, y - lastY) > 13) {
        scatter(x, y);
        lastX = x;
        lastY = y;
        lastTime = e.timeStamp;
      }
    },
    { passive: true },
  );
  document.addEventListener('click', (e) => {
    if (
      e.detail &&
      !e.target.closest('input,textarea,select,header,dialog,.slider,label') &&
      e.target.isConnected
    )
      scatter(e.clientX, e.clientY, true);
  });
  document.documentElement.addEventListener('pointerleave', reset);
  window.addEventListener('blur', reset);
  window.addEventListener('scroll', reset, { passive: true });
  document.addEventListener('motionchange', () => {
    if (!effectsOn) {
      reset();
      layer.replaceChildren();
    }
  });
})();

// Nạp mô hình sau nội dung chính và chỉ khi banner ở trong vùng nhìn thấy.
(() => {
  const hero = $('.hero'),
    home = $('#fruitHome'),
    button = $('#viewFruit'),
    zoom = $('#fruitZoom');
  const photoIcon = button.querySelector('svg').outerHTML;
  let ready = false,
    loading = false,
    visible = false,
    requested = false,
    wants3D = false;
  function showModel(active) {
    active = !!(active && ready);
    if (!active && zoom.open) zoom.close();
    home.hidden = !active;
    $('.photoTools').hidden = active;
    hero.classList.toggle('liveFruit', active);
    button.innerHTML = active
      ? photoIcon + '<span>Về ảnh</span>'
      : icon('package') + '<span>Xem bưởi 3D</span>';
    button.title = active ? 'Xem ảnh theo mùa' : 'Xem bưởi 3D';
    button.setAttribute('aria-label', button.title);
    document.dispatchEvent(new Event('fruitview'));
  }
  function fallback() {
    wants3D = false;
    showModel(false);
  }
  function failed() {
    loading = false;
    button.disabled = false;
    fallback();
    if (requested) toast('Chưa tải được mô hình. Bạn có thể xem ảnh theo mùa.');
  }
  function start() {
    if (loading || !wants3D || document.hidden || (!visible && !requested)) return;
    if (ready) return showModel(true);
    if (!$('#fruitStage').getContext('2d')) {
      button.hidden = true;
      return;
    }
    loading = true;
    button.disabled = true;
    button.querySelector('span').textContent = 'Đang tải…';
    const script = document.createElement('script');
    script.src = 'pomelo3d.js';
    script.onerror = () => {
      script.remove();
      failed();
    };
    script.onload = () => {
      loading = false;
      button.disabled = false;
      if (!window.initPomelo) return failed();
      try {
        window.initPomelo(fallback);
        ready = true;
        showModel(wants3D);
      } catch {
        failed();
      }
    };
    document.head.append(script);
  }
  function idle() {
    if (!visible || ready || !wants3D) return;
    if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1000 });
    else setTimeout(start, 120);
  }
  button.onclick = () => {
    requested = true;
    if (!home.hidden) return fallback();
    wants3D = true;
    start();
  };
  showModel(false);
  if ('IntersectionObserver' in window)
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) idle();
    }).observe(hero);
  else {
    visible = true;
    idle();
  }
  document.addEventListener('visibilitychange', idle);
  prefersStill.addEventListener?.('change', () => {
    if (conserve()) fallback();
  });
  navigator.connection?.addEventListener?.('change', () => {
    if (conserve()) fallback();
  });
})();
