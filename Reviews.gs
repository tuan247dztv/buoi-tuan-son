/**
 * Bưởi Tuấn Sơn — Web App đánh giá, dùng độc lập hoặc ghép vào router hiện có.
 * Cài Script Property SPREADSHEET_ID rồi chạy setupReviews một lần trong trình chỉnh sửa.
 * Chủ vườn chỉ duyệt trong bảng tính. API không có lệnh duyệt hoặc sửa bài.
 */
const TS_REVIEW_TAB = 'Reviews';
const TS_REVIEW_FIELDS = ['id', 'createdAt', 'name', 'rating', 'comment', 'approved'];

function reviewBook_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Missing spreadsheet ID');
  return SpreadsheetApp.openById(id);
}

function setupReviews() {
  const book = reviewBook_();
  let sheet = book.getSheetByName(TS_REVIEW_TAB);
  if (!sheet) sheet = book.insertSheet(TS_REVIEW_TAB);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(TS_REVIEW_FIELDS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, 6).setFontWeight('bold');
  }
  reviewSheet_();
}

function reviewSheet_() {
  const sheet = reviewBook_().getSheetByName(TS_REVIEW_TAB);
  if (!sheet || sheet.getRange(1, 1, 1, 6).getValues()[0].join('|') !== TS_REVIEW_FIELDS.join('|')) {
    throw new Error('Unexpected Reviews schema');
  }
  return sheet;
}

function reviewJSON_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

// Các hàm getReviews/addReview trả về object, không gửi cột nội bộ khác ra trình duyệt.
function getReviews() {
  const sheet = reviewSheet_();
  const count = sheet.getLastRow() - 1;
  const rows = count > 0 ? sheet.getRange(2, 1, count, 6).getValues() : [];
  const reviews = rows
    .filter((row) => row[5] === true)
    .reverse()
    .slice(0, 60)
    .map((row) => ({
      id: String(row[0]),
      createdAt: row[1],
      name: String(row[2]),
      rating: Number(row[3]),
      comment: String(row[4]),
      approved: true,
    }));
  return { ok: true, reviews: reviews };
}

function reviewCell_(value) {
  // Dữ liệu từ người dùng phải được lưu dưới dạng chữ, kể cả khi bắt đầu giống công thức.
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function addReview(input) {
  if (
    !input ||
    typeof input.name !== 'string' ||
    typeof input.comment !== 'string' ||
    typeof input.id !== 'string' ||
    !/^[a-zA-Z0-9_-]{10,64}$/.test(input.id)
  ) {
    return { ok: false, error: 'invalid_review' };
  }
  const name = input.name.trim();
  const comment = input.comment.trim();
  if (
    !name ||
    name.length > 64 ||
    !comment ||
    comment.length > 1000 ||
    !Number.isInteger(input.rating) ||
    input.rating < 1 ||
    input.rating > 5
  ) {
    return { ok: false, error: 'invalid_fields' };
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return { ok: false, error: 'busy' };
  try {
    const sheet = reviewSheet_();
    const count = sheet.getLastRow() - 1;
    // Mất kết nối sau khi ghi rồi gửi lại cùng ID sẽ không tạo bản trùng.
    if (
      count &&
      sheet
        .getRange(2, 1, count, 1)
        .createTextFinder(input.id)
        .matchEntireCell(true)
        .matchCase(true)
        .useRegularExpression(false)
        .findNext()
    ) {
      return { ok: true, id: input.id, received: true };
    }
    sheet.appendRow([input.id, new Date(), reviewCell_(name), input.rating, reviewCell_(comment), false]);
    sheet.getRange(sheet.getLastRow(), 6).insertCheckboxes();
    SpreadsheetApp.flush();
    return { ok: true, id: input.id, received: true };
  } finally {
    lock.releaseLock();
  }
}

// Hai điểm vào dưới đây dành cho Web App riêng. Xem hướng dẫn khi đã có doGet/doPost.
function doGet(e) {
  try {
    if (e.parameter.action === 'getReviews') return reviewJSON_(getReviews());
    return reviewJSON_({ ok: false, error: 'unsupported_action' });
  } catch (error) {
    return reviewJSON_({ ok: false, error: 'review_read_failed' });
  }
}

function doPost(e) {
  try {
    if (!e.postData || e.postData.length > 12000) return reviewJSON_({ ok: false, error: 'invalid_request' });
    const body = JSON.parse(e.postData.contents);
    if (body.action === 'addReview') return reviewJSON_(addReview(body.review));
    return reviewJSON_({ ok: false, error: 'unsupported_action' });
  } catch (error) {
    return reviewJSON_({ ok: false, error: 'review_write_failed' });
  }
}
