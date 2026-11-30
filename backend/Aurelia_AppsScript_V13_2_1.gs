// AURELIA FLORAL - TRAN TAI | GOOGLE APPS SCRIPT BACKEND (V13.2.1 - BF + MANUAL ORDER HARDENING)

var CONFIG = {
  TIMEZONE: 'Asia/Ho_Chi_Minh',
  SESSION_TTL_MS: 6 * 60 * 60 * 1000,
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_SECONDS: 900,
  WHOLESALE_MIN_SUBTOTAL: 2000000,
  WRITE_LOCK_TIMEOUT_MS: 12000,
  SHEETS: {
    ORDERS: 'Orders',
    PRODUCTS: 'Products',
    IDEMPOTENCY: 'Idempotency',
    SESSIONS: 'AdminSessions',
    LOG: 'NhatKyAdmin'
  },
  BLACK_FRIDAY: {
    enabled: true,
    discountRate: 0.30,
    eventName: 'BLACK FRIDAY',
    startsAt: '2026-11-24T00:00:00+07:00',
    endsAt: '2026-12-01T23:59:59+07:00',
    eligibleSkus: ['HL-01', 'HL-02', 'HL-03', 'HL-04']
  }
};

var FALLBACK_PRODUCTS = [
  { sku: 'HL-01', name: 'Bình Cẩm Chướng Cam Đào', category: 'Bình & Chậu Hoa', dimensions: 'Cao 35cm × Rộng 28cm', active: true, retail: 260000, wholesale: 205000, vat: '0%', note: 'Bình & Chậu Hoa • Cao 35cm × Rộng 28cm', tier: 'M', image: 'images/0c69c6fd2f1daf43f60c18.jpg', badge: 'Bán Chạy' },
  { sku: 'HL-02', name: 'Bình Hồng Xanh & Trắng', category: 'Bình & Chậu Hoa', dimensions: 'Cao 40cm × Rộng 30cm', active: true, retail: 320000, wholesale: 255000, vat: '0%', note: 'Bình & Chậu Hoa • Cao 40cm × Rộng 30cm', tier: 'M', image: 'images/5db773259ac51a9b43d414.jpg', badge: 'Mẫu Mới' },
  { sku: 'HL-03', name: 'Bình Mẫu Đơn Hồng Phấn', category: 'Bình & Chậu Hoa', dimensions: 'Cao 42cm × Rộng 32cm', active: true, retail: 350000, wholesale: 280000, vat: '0%', note: 'Bình & Chậu Hoa • Cao 42cm × Rộng 32cm', tier: 'M', image: 'images/9b992b08c2e842b61bf913.jpg', badge: 'Ngọt Ngào' },
  { sku: 'HL-04', name: 'Bình Sao Nhái Tím Lavender', category: 'Bình & Chậu Hoa', dimensions: 'Cao 45cm × Rộng 32cm', active: true, retail: 290000, wholesale: 230000, vat: '0%', note: 'Bình & Chậu Hoa • Cao 45cm × Rộng 32cm', tier: 'M', image: 'images/9d9ad10b38ebb8b5e1fa10.jpg', badge: 'Nhẹ Nhàng' },
  { sku: 'HL-05', name: 'Chậu Mộc Lan Hồng Khảm Trai', category: 'Bình & Chậu Hoa', dimensions: 'Cao 65cm × Rộng 45cm', active: true, retail: 850000, wholesale: 680000, vat: '0%', note: 'Bình & Chậu Hoa • Cao 65cm × Rộng 45cm', tier: 'L', image: 'images/4a93af0346e3c6bd9ff220.jpg', badge: 'Sang Trọng' },
  { sku: 'HL-06', name: 'Chậu Lan Hồ Điệp Hồng Vân Gân', category: 'Lan Hồ Điệp Quà Tặng', dimensions: 'Cao 70cm × Rộng 45cm (9 cành)', active: true, retail: 750000, wholesale: 600000, vat: '0%', note: 'Lan Hồ Điệp Quà Tặng • Cao 70cm × Rộng 45cm (9 cành)', tier: 'L', image: 'images/57db874b6eabeef5b7ba22.jpg', badge: 'Cao Cấp' },
  { sku: 'HL-07', name: 'Bình Lan Hồ Điệp Tím Vân Đỏ Vàng', category: 'Lan Hồ Điệp Quà Tặng', dimensions: 'Cao 95cm × Rộng 55cm (12 cành)', active: true, retail: 1650000, wholesale: 1320000, vat: '0%', note: 'Lan Hồ Điệp Quà Tặng • Cao 95cm × Rộng 55cm (12 cành)', tier: 'XL', image: 'images/83c91764fe847eda279527.jpg', badge: 'Tặng Sếp / Đối Tác' },
  { sku: 'HL-08', name: 'Bình Lan Tím Cao Chậu Lưới Vàng Đen', category: 'Lan Hồ Điệp Quà Tặng', dimensions: 'Cao 110cm × Rộng 60cm (15 cành)', active: true, retail: 2050000, wholesale: 1640000, vat: '0%', note: 'Lan Hồ Điệp Quà Tặng • Cao 110cm × Rộng 60cm (15 cành)', tier: 'XL', image: 'images/decd785c91bc11e248ad28.jpg', badge: 'Đại Sảnh' },
  { sku: 'HL-09', name: 'Chậu Lan Hồ Điệp Tím Trắng Xòe Tròn', category: 'Lan Hồ Điệp Quà Tặng', dimensions: 'Cao 85cm × Rộng 55cm (12 cành)', active: true, retail: 1450000, wholesale: 1160000, vat: '0%', note: 'Lan Hồ Điệp Quà Tặng • Cao 85cm × Rộng 55cm (12 cành)', tier: 'XL', image: 'images/c59f5432bdd23d8c64c330.jpg', badge: 'Mẫu VIP' },
  { sku: 'HL-10', name: 'Chậu Lan Hồ Điệp Vàng Cam Rực Rỡ', category: 'Lan Hồ Điệp Quà Tặng', dimensions: 'Cao 85cm × Rộng 55cm (12 cành)', active: true, retail: 1450000, wholesale: 1160000, vat: '0%', note: 'Lan Hồ Điệp Quà Tặng • Cao 85cm × Rộng 55cm (12 cành)', tier: 'XL', image: 'images/69d884486da8edf6b4b929.jpg', badge: 'Khai Trương' },
  { sku: 'HL-11', name: 'Chậu Lan Hồ Điệp Vàng Chanh Chậu Sứ Trắng', category: 'Lan Hồ Điệp Quà Tặng', dimensions: 'Cao 68cm × Rộng 42cm (8 cành)', active: true, retail: 690000, wholesale: 550000, vat: '0%', note: 'Lan Hồ Điệp Quà Tặng • Cao 68cm × Rộng 42cm (8 cành)', tier: 'L', image: 'images/d6bdc22f2bcfab91f2de21.jpg', badge: 'Thanh Lịch' },
  { sku: 'HL-12', name: 'Giỏ Mây Hoa Hồng Phối Ly', category: 'Giỏ Mây & Hàng Rào', dimensions: 'Cao 42cm × Ngang 38cm', active: true, retail: 280000, wholesale: 220000, vat: '0%', note: 'Giỏ Mây & Hàng Rào • Cao 42cm × Ngang 38cm', tier: 'M', image: 'images/3f0876999f791f2746685.jpg', badge: 'Khai Trương' },
  { sku: 'HL-13', name: 'Giỏ Mây Hồng Pastel & Tím Lavender', category: 'Giỏ Mây & Hàng Rào', dimensions: 'Cao 42cm × Ngang 38cm', active: true, retail: 280000, wholesale: 220000, vat: '0%', note: 'Giỏ Mây & Hàng Rào • Cao 42cm × Ngang 38cm', tier: 'M', image: 'images/242cb3815a61da3f83704.jpg', badge: 'Quà Tặng' },
  { sku: 'HL-14', name: 'Chậu Hàng Rào Hồng & Cẩm Chướng', category: 'Giỏ Mây & Hàng Rào', dimensions: 'Cao 28cm × Dài 35cm', active: true, retail: 190000, wholesale: 148000, vat: '0%', note: 'Giỏ Mây & Hàng Rào • Cao 28cm × Dài 35cm', tier: 'S', image: 'images/28de394cd0ac50f209bd25.jpg', badge: 'Sỉ Chạy' },
  { sku: 'HL-15', name: 'Chậu Tiểu Cảnh Sen Đá & Xương Rồng', category: 'Sen Đá & Tiểu Cảnh', dimensions: 'Cao 18cm × Rộng 14cm', active: true, retail: 65000, wholesale: 48000, vat: '0%', note: 'Sen Đá & Tiểu Cảnh • Cao 18cm × Rộng 14cm', tier: 'S', image: 'images/9bf04860a18021de78917.jpg', badge: 'Để Bàn' },
  { sku: 'HL-16', name: 'Bình Oải Hương Lavender Tím Gốm Rạn', category: 'Bình & Chậu Hoa', dimensions: 'Cao 38cm × Rộng 26cm', active: true, retail: 260000, wholesale: 205000, vat: '0%', note: 'Bình & Chậu Hoa • Cao 38cm × Rộng 26cm', tier: 'M', image: 'images/134decdd053d8563dc2c12.jpg', badge: 'Bán Chạy' },
  { sku: 'HL-17', name: 'Bình Hồng Đỏ Nhung Vân Đá Chỉ Vàng', category: 'Bình & Chậu Hoa', dimensions: 'Cao 48cm × Rộng 35cm', active: true, retail: 450000, wholesale: 360000, vat: '0%', note: 'Bình & Chậu Hoa • Cao 48cm × Rộng 35cm', tier: 'M', image: 'images/c55846c8af282f7676393.jpg', badge: 'Sang Trọng' },
  { sku: 'HL-18', name: 'Bình Tulip Đỏ Trắng Phối Hoa Nhí', category: 'Bình & Chậu Hoa', dimensions: 'Cao 40cm × Rộng 26cm', active: true, retail: 340000, wholesale: 270000, vat: '0%', note: 'Bình & Chậu Hoa • Cao 40cm × Rộng 26cm', tier: 'M', image: 'images/b1f181626882e8dcb19311.jpg', badge: 'Mẫu Mới' },
  { sku: 'HL-19', name: 'Bình Cẩm Chướng Đỏ Cam Trắng', category: 'Bình & Chậu Hoa', dimensions: 'Cao 36cm × Rộng 28cm', active: true, retail: 270000, wholesale: 215000, vat: '0%', note: 'Bình & Chậu Hoa • Cao 36cm × Rộng 28cm', tier: 'M', image: 'images/bf112686cf664f38167716.jpg', badge: 'Nổi Bật' },
  { sku: 'HL-20', name: 'Bình Cành Lựu Đỏ Xum Xuê Trái', category: 'Bình & Chậu Hoa', dimensions: 'Cao 55cm × Rộng 38cm', active: true, retail: 390000, wholesale: 310000, vat: '0%', note: 'Bình & Chậu Hoa • Cao 55cm × Rộng 38cm', tier: 'M', image: 'images/bd38aaaa434ac3149a5b24.jpg', badge: 'Tài Lộc' },
  { sku: 'HL-21', name: 'Bình Bông Lúa, Tulip & Cúc Để Bàn (1 Bình)', category: 'Bình & Chậu Hoa', dimensions: 'Cao 32–42cm × Rộng 25cm', active: true, retail: 230000, wholesale: 180000, vat: '0%', note: 'Bình & Chậu Hoa • Cao 32–42cm × Rộng 25cm', tier: 'M', image: 'images/a2fa246acd8a4dd4149b8.jpg', badge: 'Đa Dạng Mẫu' },
  { sku: 'HL-22', name: 'Bình Hoa & Lan Mini Để Bàn (1 Bình)', category: 'Bình & Chậu Hoa', dimensions: 'Cao 35–45cm × Rộng 28cm', active: true, retail: 220000, wholesale: 175000, vat: '0%', note: 'Bình & Chậu Hoa • Cao 35–45cm × Rộng 28cm', tier: 'M', image: 'images/43fbe66a0f8a8fd4d69b9.jpg', badge: 'Bán Chạy' }
];

var ORDERS_HEADERS = [
  'Mã Đơn', 'Thời Gian Đặt', 'Tên Khách Hàng', 'Số Điện Thoại / Zalo', 'Địa Chỉ Giao Hàng',
  'Loại Khách', 'Chi Tiết Sản Phẩm', 'Biển Chúc Mừng', 'Tạm Tính', 'Chiết Khấu',
  'Phí Vận Chuyển', 'Tổng Thanh Toán', 'Hình Thức Thanh Toán', 'Ghi Chú / VAT', 'Trạng Thái',
  'Idempotency Key', 'Có VAT', 'Tên công ty', 'Mã số thuế', 'Email VAT',
  'Chi tiết sản phẩm JSON', 'Nguồn đơn hàng', 'Ngày Giao Dự Kiến', 'Payment Status', 'Paid Amount',
  'Refund Amount', 'Refund Status', 'Shipping Type', 'Actual Shipping Fee', 'Order Version',
  'Updated At', 'Updated By', 'Server Calculation Hash', 'Đối Chiếu Sao Kê'
];

var PRODUCTS_HEADERS = [
  'SKU', 'Tên sản phẩm', 'Active', 'Giá lẻ', 'Giá sỉ',
  'VAT Rate', 'Ghi chú', 'Shipping Tier', 'Image URL', 'Badge'
];

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var ordersSheet = getOrCreateSheet_(ss, CONFIG.SHEETS.ORDERS, ORDERS_HEADERS);
  ordersSheet.setFrozenRows(1);
  if (ordersSheet.getLastColumn() < ORDERS_HEADERS.length) {
    ordersSheet.getRange(1, 1, 1, ORDERS_HEADERS.length).setValues([ORDERS_HEADERS]);
    ordersSheet.getRange(1, 1, 1, ORDERS_HEADERS.length).setFontWeight('bold');
  }

  var productsSheet = getOrCreateSheet_(ss, CONFIG.SHEETS.PRODUCTS, PRODUCTS_HEADERS);
  productsSheet.setFrozenRows(1);

  if (productsSheet.getLastRow() <= 1) {
    var rows = [];
    for (var i = 0; i < FALLBACK_PRODUCTS.length; i++) {
      var p = FALLBACK_PRODUCTS[i];
      rows.push([
        p.sku,
        p.name,
        true,
        formatVndServer_(p.retail).replace(' đ', ' ₫'),
        formatVndServer_(p.wholesale).replace(' đ', ' ₫'),
        p.vat || '0%',
        p.note,
        p.tier,
        p.image || '',
        p.badge || ''
      ]);
    }
    productsSheet.getRange(2, 1, rows.length, 10).setValues(rows);
    appendAdminLog_(ss, 'Đồng bộ danh mục', '-', 'Khởi tạo ' + rows.length + ' sản phẩm lên tab Products');
  }

  var idempSheet = getOrCreateSheet_(ss, CONFIG.SHEETS.IDEMPOTENCY, [
    'Idempotency Key', 'Action', 'Mã Đơn', 'Response JSON', 'Created At'
  ]);
  idempSheet.setFrozenRows(1);

  var sessSheet = getOrCreateSheet_(ss, CONFIG.SHEETS.SESSIONS, [
    'sessionToken', 'createdAt', 'expiresAt', 'status'
  ]);
  sessSheet.setFrozenRows(1);

  var logSheet = getOrCreateSheet_(ss, CONFIG.SHEETS.LOG, [
    'Thời gian', 'Hành động', 'Mã đơn', 'Chi tiết'
  ]);
  logSheet.setFrozenRows(1);

  // Không tự tạo mật khẩu mặc định. Chủ shop phải chủ động chạy setAdminPin() một lần.
  return 'Đã khởi tạo cấu trúc bảng dữ liệu Aurelia Floral. Kiểm tra ADMIN_PIN_HASH trước khi mở đăng nhập Admin.';
}

function setAdminPin(newPinArg) {
  var rawPin = String(newPinArg || '').trim();
  if (!rawPin) {
    try {
      var ui = SpreadsheetApp.getUi();
      var resp = ui.prompt(
        'Đặt Mật Khẩu Quản Trị Aurelia Floral',
        'Nhập mật khẩu mới (tối thiểu 8 ký tự):',
        ui.ButtonSet.OK_CANCEL
      );
      if (resp.getSelectedButton() !== ui.Button.OK) return;
      rawPin = String(resp.getResponseText() || '').trim();
    } catch (e) {
      throw new Error('Vui lòng truyền mật khẩu vào hàm, ví dụ: setAdminPin("MatKhauMoi2026")');
    }
  }

  if (rawPin.length < 8) {
    throw new Error('Mật khẩu quản trị phải có tối thiểu 8 ký tự!');
  }

  var props = PropertiesService.getScriptProperties();
  props.setProperty('ADMIN_PIN_HASH', sha256Hex_(rawPin));
  props.setProperty('ADMIN_PIN_UPDATED_AT', formatNowVn_());

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sessSheet = ss.getSheetByName(CONFIG.SHEETS.SESSIONS);
  if (sessSheet && sessSheet.getLastRow() > 1) {
    var numRows = sessSheet.getLastRow() - 1;
    var statuses = [];
    for (var i = 0; i < numRows; i++) {
      statuses.push(['revoked']);
    }
    sessSheet.getRange(2, 4, numRows, 1).setValues(statuses);
  }
  appendAdminLog_(ss, 'Đổi mật khẩu Admin', '-', 'Đã cập nhật ADMIN_PIN mới và thu hồi phiên cũ');
  return 'Đã cập nhật mật khẩu quản trị thành công!';
}

function doGet(e) {
  var params = (e && e.parameter) ? e.parameter : {};
  var action = String(params.action || '').trim();

  if (action === 'ping') {
    return jsonResponse_({
      status: 'success',
      ok: true,
      message: 'pong',
      timestamp: formatNowVn_()
    });
  }

  if (action === 'checkPayment') {
    return handleCheckPayment_(params);
  }

  if (action === 'getCatalog') {
    return handleGetCatalog_(SpreadsheetApp.getActiveSpreadsheet(), false);
  }

  return jsonResponse_({
    status: 'success',
    ok: true,
    service: 'Aurelia Floral Apps Script Backend V13',
    timestamp: formatNowVn_()
  });
}

// Danh sách action chỉ đọc (không tranh ScriptLock toàn cục)
function isReadOnlyAction_(action) {
  return action === 'getOrders' || action === 'getCatalog' || action === 'getAdminCatalog' || action === 'validateSession' || action === 'getAdminEvents' || action === 'inspectEventsSchema';
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({
        status: 'error',
        ok: false,
        code: 'BAD_REQUEST',
        message: 'Thiếu dữ liệu body POST.'
      });
    }

    var payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse_({
        status: 'error',
        ok: false,
        code: 'INVALID_JSON',
        message: 'Dữ liệu gửi lên không đúng định dạng JSON.'
      });
    }

    var action = String(payload.action || 'createOrder').trim();
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // PHASE 2: Tách luồng chỉ đọc (không khóa toàn cục) khỏi luồng ghi dữ liệu
    if (isReadOnlyAction_(action)) {
      switch (action) {
        case 'validateSession':
          return handleValidateSession_(ss, payload);
        case 'getOrders':
          return handleGetOrders_(ss, payload);
        case 'getCatalog':
          return handleGetCatalog_(ss, false);
        case 'getAdminCatalog':
          return handleGetAdminCatalog_(ss, payload);
        case 'getAdminEvents':
          return handleGetAdminEvents_(ss, payload);
        case 'inspectEventsSchema':
          return handleInspectEventsSchema_(ss, payload);
      }
    }

    // Các thao tác ghi dữ liệu / thay đổi trạng thái / quản lý phiên dùng ScriptLock nguyên tử
    var lock = LockService.getScriptLock();
    var hasLock = lock.tryLock(CONFIG.WRITE_LOCK_TIMEOUT_MS);
    if (!hasLock) {
      return jsonResponse_({
        status: 'error',
        ok: false,
        code: 'SERVER_BUSY',
        message: 'Hệ thống đang bận xử lý tác vụ ghi dữ liệu khác, vui lòng thử lại sau 2 giây.'
      });
    }

    try {
      switch (action) {
        case 'createOrder':
          return handleCreateOrder_(ss, payload, false);
        case 'adminLogin':
          return handleAdminLogin_(ss, payload);
        case 'adminLogout':
          return handleAdminLogout_(ss, payload);
        case 'updateOrderStatus':
          return handleUpdateOrderStatus_(ss, payload);
        case 'updateOrderPayment':
          return handleUpdateOrderPayment_(ss, payload);
        case 'createManualOrder':
          return handleCreateManualOrder_(ss, payload);
        case 'seedCatalog':
          return handleSeedCatalog_(ss, payload);
        case 'addProduct':
          return handleUpsertProduct_(ss, payload, 'add');
        case 'updateProduct':
          return handleUpsertProduct_(ss, payload, 'edit');
        case 'toggleProductActive':
          return handleToggleProductActive_(ss, payload);
        case 'saveAdminEvent':
          return handleSaveAdminEvent_(ss, payload);
        case 'setAdminEventStatus':
          return handleSetAdminEventStatus_(ss, payload);
        case 'applyEventsSchemaMigration':
          return handleApplyEventsSchemaMigration_(ss, payload);
        default:
          return jsonResponse_({
            status: 'error',
            ok: false,
            code: 'UNSUPPORTED_ACTION',
            message: 'Hành động không được hỗ trợ: ' + action
          });
      }
    } finally {
      if (hasLock) {
        try { lock.releaseLock(); } catch (ignore) {}
      }
    }
  } catch (err) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      code: 'INTERNAL_ERROR',
      message: err && err.message ? err.message : 'Lỗi nội bộ máy chủ Google Apps Script.'
    });
  }
}


var EVENTS_SHEET_NAME = 'Events';
var EVENTS_BASE_HEADERS = ['Event ID','Tên sự kiện','Mô tả','Bắt đầu','Kết thúc','Loại giảm','Giá trị giảm','Trạng thái','Danh sách SKU JSON','Cập nhật lúc','Cập nhật bởi'];
var EVENTS_CAMPAIGN_HEADERS = ['Theme ID','Hero Image','Decor Image'];
var EVENTS_HEADERS = EVENTS_BASE_HEADERS.concat(EVENTS_CAMPAIGN_HEADERS);
var EVENT_THEME_IDS_ = ['black-friday','tet','valentine','march-8','october-20','christmas','summer','signature'];
var BLACK_FRIDAY_ALLOWED_SKUS_ = ['HL-01','HL-02','HL-03','HL-04'];

function getEventsSheet_(ss) {
  return ss ? ss.getSheetByName(EVENTS_SHEET_NAME) : null;
}

function eventHeaderValues_(sheet) {
  var lastColumn = Math.max(0, Number(sheet.getLastColumn()) || 0);
  if (!lastColumn) return [];
  return sheet.getRange(1,1,1,lastColumn).getValues()[0].map(function(value) { return String(value || '').trim(); });
}

function eventSchemaFingerprint_(sheet, headers, lastRow, lastColumn) {
  return JSON.stringify({ sheetId:sheet && sheet.getSheetId ? sheet.getSheetId() : null, lastRow:lastRow || 0, lastColumn:lastColumn || 0, headers:headers || [] });
}

function inspectEventsSchema_(ss) {
  var sheet = getEventsSheet_(ss);
  if (!sheet) {
    return { sheetExists:false, sheetName:EVENTS_SHEET_NAME, action:'create', safeToApply:true, currentHeaders:[], missingBaseHeaders:[], missingCampaignHeaders:EVENTS_CAMPAIGN_HEADERS.slice(), lastRow:0, lastColumn:0, fingerprint:'missing', preservesLegacyBlackFriday:true, message:'Migration chỉ tạo tab Events sau khi được xác nhận; cấu hình Black Friday cũ vẫn được đọc riêng.' };
  }
  var headers = eventHeaderValues_(sheet);
  var lastRow = Math.max(0, Number(sheet.getLastRow()) || 0);
  var lastColumn = Math.max(0, Number(sheet.getLastColumn()) || 0);
  var nonEmptyHeaders = headers.filter(Boolean);
  var duplicates = nonEmptyHeaders.filter(function(value, index) { return nonEmptyHeaders.indexOf(value) !== index; });
  var missingBase = EVENTS_BASE_HEADERS.filter(function(header) { return headers.indexOf(header) === -1; });
  var missingCampaign = EVENTS_CAMPAIGN_HEADERS.filter(function(header) { return headers.indexOf(header) === -1; });
  var blank = nonEmptyHeaders.length === 0;
  var safe = false;
  var action = 'blocked';
  var message = '';

  if (duplicates.length) {
    message = 'Không thể migration an toàn vì hàng tiêu đề có tên cột trùng: ' + Array.from(new Set(duplicates)).join(', ') + '.';
  } else if (blank && lastRow <= 1) {
    safe = true;
    action = 'initialize-empty';
    message = 'Tab Events đang trống; có thể ghi hàng tiêu đề chuẩn mà không đụng tới dữ liệu sự kiện.';
  } else if (missingBase.length) {
    message = 'Không thể tự migration vì thiếu cột nền: ' + missingBase.join(', ') + '. Không có dữ liệu nào bị thay đổi.';
  } else if (missingCampaign.length) {
    safe = true;
    action = 'append-columns';
    message = 'Có thể nối thêm ba cột campaign ở cuối hàng tiêu đề; các cột và dữ liệu đang có sẽ được giữ nguyên.';
  } else {
    safe = true;
    action = 'up-to-date';
    message = 'Schema đã có đủ trường campaign; không cần thay đổi.';
  }

  return { sheetExists:true, sheetName:EVENTS_SHEET_NAME, action:action, safeToApply:safe, currentHeaders:headers, missingBaseHeaders:missingBase, missingCampaignHeaders:missingCampaign, duplicateHeaders:Array.from(new Set(duplicates)), lastRow:lastRow, lastColumn:lastColumn, fingerprint:eventSchemaFingerprint_(sheet,headers,lastRow,lastColumn), preservesLegacyBlackFriday:true, message:message };
}

function getEventHeaderMap_(sheet, requireCampaignFields) {
  if (!sheet) return null;
  var headers = eventHeaderValues_(sheet);
  var map = {};
  headers.forEach(function(header, index) {
    if (!header) return;
    if (Object.prototype.hasOwnProperty.call(map,header)) throw new Error('Schema Events có tiêu đề trùng: ' + header + '. Hãy chạy kiểm tra migration trước khi sửa sự kiện.');
    map[header] = index + 1;
  });
  var missingBase = EVENTS_BASE_HEADERS.filter(function(header) { return !map[header]; });
  if (missingBase.length) throw new Error('Schema Events thiếu cột nền: ' + missingBase.join(', ') + '. Dữ liệu chưa được thay đổi.');
  if (requireCampaignFields) {
    var missingCampaign = EVENTS_CAMPAIGN_HEADERS.filter(function(header) { return !map[header]; });
    if (missingCampaign.length) throw new Error('Thiếu ba cột campaign (' + missingCampaign.join(', ') + '). Hãy kiểm tra preflight và áp dụng migration có kiểm soát trước khi lưu.');
  }
  return map;
}

function applyEventsSchemaMigration_(ss, fingerprint) {
  var plan = inspectEventsSchema_(ss);
  if (!plan.safeToApply) throw new Error(plan.message || 'Schema Events không thể migration an toàn.');
  if (String(fingerprint || '') !== plan.fingerprint) throw new Error('Schema hoặc số dòng đã thay đổi sau lần kiểm tra. Hãy chạy preflight lại; migration chưa được áp dụng.');
  if (plan.action === 'up-to-date') return plan;

  var sheet;
  if (plan.action === 'create') {
    if (getEventsSheet_(ss)) throw new Error('Tab Events vừa được tạo bởi một thao tác khác. Hãy chạy preflight lại.');
    sheet = ss.insertSheet(EVENTS_SHEET_NAME);
    sheet.getRange(1,1,1,EVENTS_HEADERS.length).setValues([EVENTS_HEADERS]);
    sheet.getRange(1,1,1,EVENTS_HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  } else {
    sheet = getEventsSheet_(ss);
    if (!sheet) throw new Error('Tab Events không còn tồn tại. Hãy chạy preflight lại.');
    if (plan.action === 'initialize-empty') {
      sheet.getRange(1,1,1,EVENTS_HEADERS.length).setValues([EVENTS_HEADERS]);
      sheet.getRange(1,1,1,EVENTS_HEADERS.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    } else if (plan.action === 'append-columns') {
      var missing = plan.missingCampaignHeaders;
      sheet.getRange(1,plan.lastColumn + 1,1,missing.length).setValues([missing]);
      sheet.getRange(1,plan.lastColumn + 1,1,missing.length).setFontWeight('bold');
    }
  }
  return inspectEventsSchema_(ss);
}

function handleInspectEventsSchema_(ss, payload) {
  var auth = verifyActiveSession_(ss, String(payload.sessionToken || '').trim());
  if (!auth.valid) return jsonResponse_({status:'error',ok:false,code:'SESSION_EXPIRED',message:auth.message});
  return jsonResponse_({status:'success',ok:true,preflight:inspectEventsSchema_(ss)});
}

function handleApplyEventsSchemaMigration_(ss, payload) {
  var auth = verifyActiveSession_(ss, String(payload.sessionToken || '').trim());
  if (!auth.valid) return jsonResponse_({status:'error',ok:false,code:'SESSION_EXPIRED',message:auth.message});
  if (payload.confirmMigration !== true) throw new Error('Cần xác nhận migration sau khi xem kết quả preflight.');
  var result = applyEventsSchemaMigration_(ss, String(payload.fingerprint || ''));
  return jsonResponse_({status:'success',ok:true,preflight:result,message:'Migration hoàn tất; dữ liệu và cấu hình Black Friday cũ được giữ nguyên.'});
}

function isoEventDate_(value) {
  var date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function readAdminEvents_(ss) {
  var sheet = getEventsSheet_(ss);
  if (!sheet || sheet.getLastRow() <= 1) return [];
  var map = getEventHeaderMap_(sheet, false);
  var rowCount = sheet.getLastRow() - 1;
  var lastColumn = Math.max(sheet.getLastColumn(), Math.max.apply(null, Object.keys(map).map(function(key){ return map[key]; })));
  var values = sheet.getRange(2,1,rowCount,lastColumn).getValues();
  return values.map(function(row) {
    var skus = [];
    try { skus = JSON.parse(String(row[map['Danh sách SKU JSON'] - 1] || '[]')); } catch (e) {}
    var themeColumn = map['Theme ID'];
    var heroColumn = map['Hero Image'];
    var decorColumn = map['Decor Image'];
    return {
      id:String(row[map['Event ID'] - 1] || ''),
      name:String(row[map['Tên sự kiện'] - 1] || ''),
      description:String(row[map['Mô tả'] - 1] || ''),
      startsAt:isoEventDate_(row[map['Bắt đầu'] - 1]),
      endsAt:isoEventDate_(row[map['Kết thúc'] - 1]),
      discountType:String(row[map['Loại giảm'] - 1] || 'percent'),
      discountValue:Number(row[map['Giá trị giảm'] - 1]) || 0,
      status:String(row[map['Trạng thái'] - 1] || 'draft'),
      productSkus:Array.isArray(skus) ? skus : [],
      themeId:themeColumn ? String(row[themeColumn - 1] || 'signature') : 'signature',
      heroImage:heroColumn ? String(row[heroColumn - 1] || '') : '',
      decorImage:decorColumn ? String(row[decorColumn - 1] || '') : ''
    };
  }).filter(function(ev) { return ev.id && ev.name; });
}

function getLegacyBlackFridayEvent_(requireActive) {
  var bf = CONFIG.BLACK_FRIDAY || {};
  if (bf.enabled === false) return null;
  var starts = new Date(bf.startsAt).getTime();
  var ends = new Date(bf.endsAt).getTime();
  var now = Date.now();
  if (!Number.isFinite(starts) || !Number.isFinite(ends) || ends <= starts) return null;
  if (requireActive && (now < starts || now > ends)) return null;
  var allow = {};
  BLACK_FRIDAY_ALLOWED_SKUS_.forEach(function(sku) { allow[sku] = true; });
  var skus = (Array.isArray(bf.eligibleSkus) ? bf.eligibleSkus : []).map(function(sku) { return String(sku || '').trim().toUpperCase(); }).filter(function(sku,index,list) { return allow[sku] && list.indexOf(sku) === index; });
  if (!skus.length) return null;
  return { id:'legacy-black-friday', name:String(bf.eventName || 'BLACK FRIDAY'), description:'Ưu đãi Black Friday dành riêng cho bốn mẫu hoa được chọn.', startsAt:new Date(starts).toISOString(), endsAt:new Date(ends).toISOString(), discountType:'percent', discountValue:(Number(bf.discountRate) || 0.30) * 100, status:'scheduled', productSkus:skus, themeId:'black-friday', heroImage:'', decorImage:'' };
}

function getActivePromotionsMap_(ss) {
  var map = {};
  var legacy = getLegacyBlackFridayEvent_(true);
  if (legacy) legacy.productSkus.forEach(function(sku) { map[String(sku).toUpperCase()] = legacy; });
  var sheet = getEventsSheet_(ss);
  if (!sheet) return map;
  var now = Date.now();
  var events = readAdminEvents_(ss);
  for (var i=0;i<events.length;i++) {
    var ev = events[i];
    if (ev.status !== 'scheduled') continue;
    if (now < new Date(ev.startsAt).getTime() || now > new Date(ev.endsAt).getTime()) continue;
    var eligibleSkus = ev.productSkus || [];
    if (isBlackFridayCampaignEvent_(ev)) eligibleSkus = eligibleSkus.filter(function(sku) { return BLACK_FRIDAY_ALLOWED_SKUS_.indexOf(String(sku).toUpperCase()) !== -1; });
    eligibleSkus.forEach(function(sku) {
      var key = String(sku).toUpperCase();
      if (!Object.prototype.hasOwnProperty.call(map,key)) map[key] = ev;
    });
  }
  return map;
}

function calculateEventPromotionPriceServer_(basePrice, promotion) {
  var base=Math.max(0,Math.round(Number(basePrice)||0));
  if (!promotion) return {unitPrice:base,isDiscounted:false,discountAmount:0,discountRate:0};
  var value=Number(promotion.discountValue)||0, discount=0;
  if (promotion.discountType==='percent') discount=Math.round(base*Math.min(100,Math.max(0,value))/100);
  else discount=Math.min(base,Math.max(0,Math.round(value)));
  var finalPrice=Math.max(0,base-discount);
  return {unitPrice:finalPrice,isDiscounted:discount>0,discountAmount:discount,discountRate:base>0?discount/base:0,promotionId:promotion.id,promotionName:promotion.name};
}

function isBlackFridayCampaignEvent_(event) {
  var themeId = String(event && event.themeId || '');
  var name = String(event && event.name || '').toLowerCase().replace(/[–—]/g, '-');
  return themeId === 'black-friday' || /black\s*-?\s*friday|blackfriday/.test(name);
}

function getPublicActivePromotions_(ss) {
  var sheet = getEventsSheet_(ss);
  if (!sheet) return {enabled:false,events:[]};
  var now = Date.now();
  var legacy = getLegacyBlackFridayEvent_(true);
  var reserved = {};
  var result = [];
  if (legacy) {
    legacy.productSkus.forEach(function(sku) { reserved[String(sku).toUpperCase()] = true; });
    result.push(legacy);
  }
  var events = readAdminEvents_(ss);
  var claimed = {};
  if (legacy) legacy.productSkus.forEach(function(sku) { claimed[String(sku).toUpperCase()] = true; });
  events.forEach(function(ev) {
    if (ev.status !== 'scheduled') return;
    var start = new Date(ev.startsAt).getTime(), end = new Date(ev.endsAt).getTime();
    if (!Number.isFinite(start) || !Number.isFinite(end) || now < start || now > end) return;
    var skus = (ev.productSkus || []).map(function(sku){ return String(sku).toUpperCase(); }).filter(function(sku) {
      if (isBlackFridayCampaignEvent_(ev) && BLACK_FRIDAY_ALLOWED_SKUS_.indexOf(sku) === -1) return false;
      if (reserved[sku] || claimed[sku]) return false;
      claimed[sku] = true;
      return true;
    });
    if (!skus.length) return;
    result.push({ id:ev.id, name:ev.name, description:ev.description, startsAt:ev.startsAt, endsAt:ev.endsAt, discountType:ev.discountType, discountValue:ev.discountValue, productSkus:skus, themeId:EVENT_THEME_IDS_.indexOf(ev.themeId) !== -1 ? ev.themeId : 'signature', heroImage:ev.heroImage || '', decorImage:ev.decorImage || '' });
  });
  return {enabled:true,events:result};
}

function handleGetAdminEvents_(ss, payload) {
  var auth = verifyActiveSession_(ss, String(payload.sessionToken || '').trim());
  if (!auth.valid) return jsonResponse_({ status:'error', ok:false, code:'SESSION_EXPIRED', message:auth.message });
  return jsonResponse_({ status:'success', ok:true, events:readAdminEvents_(ss), schema:inspectEventsSchema_(ss) });
}

function sanitizeCampaignImage_(value, fieldName) {
  var image = String(value || '').trim();
  if (!image) return '';
  if (image.length > 2048 || /[\u0000-\u0020]/.test(image)) throw new Error(fieldName + ' không hợp lệ.');
  if (/^https:\/\/[^\s]+$/i.test(image)) return image;
  if (/^(?:\.\/)?images\/[A-Za-z0-9._/%-]+(?:\?[A-Za-z0-9._~!$&'()*+,;=:@%/?#-]*)?$/i.test(image)) return image;
  if (/^\/images\/[A-Za-z0-9._/%-]+(?:\?[A-Za-z0-9._~!$&'()*+,;=:@%/?#-]*)?$/i.test(image)) return image;
  throw new Error(fieldName + ' phải là URL HTTPS hoặc đường dẫn trong thư mục images/.');
}

function validateEventPayload_(ev) {
  if (!ev || typeof ev !== 'object') throw new Error('Thiếu dữ liệu sự kiện.');
  var name = sanitizeText_(ev.name);
  var start = new Date(ev.startsAt).getTime(), end = new Date(ev.endsAt).getTime();
  var type = String(ev.discountType || 'percent');
  var value = Number(ev.discountValue);
  var status = String(ev.status || 'draft');
  var skus = Array.isArray(ev.productSkus) ? ev.productSkus.map(function(s){ return String(s || '').trim().toUpperCase(); }).filter(Boolean) : [];
  var themeId = String(ev.themeId || 'signature').trim();
  if (!name || name.length > 100) throw new Error('Tên sự kiện không hợp lệ (tối đa 100 ký tự).');
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) throw new Error('Khoảng thời gian sự kiện không hợp lệ.');
  if (type !== 'percent' && type !== 'fixed') throw new Error('Loại giảm giá không hợp lệ.');
  if (!Number.isFinite(value) || value <= 0 || (type === 'percent' && value > 100)) throw new Error('Mức giảm giá không hợp lệ.');
  if (['draft','scheduled'].indexOf(status) === -1) throw new Error('Trạng thái lưu không hợp lệ.');
  if (!skus.length || skus.length > 500 || skus.some(function(s){ return !/^[A-Z0-9_-]{2,32}$/.test(s); })) throw new Error('Danh sách SKU không hợp lệ.');
  if (EVENT_THEME_IDS_.indexOf(themeId) === -1) throw new Error('Chủ đề campaign không hợp lệ.');
  if (isBlackFridayCampaignEvent_({themeId:themeId,name:name}) && skus.some(function(sku){ return BLACK_FRIDAY_ALLOWED_SKUS_.indexOf(sku) === -1; })) throw new Error('Black Friday chỉ được áp dụng cho HL-01, HL-02, HL-03 và HL-04.');
  return { id:String(ev.id || '').trim(), name:name, description:sanitizeText_(ev.description || '').slice(0,500), startsAt:new Date(start), endsAt:new Date(end), discountType:type, discountValue:value, status:status, productSkus:Array.from(new Set(skus)), themeId:themeId, heroImage:sanitizeCampaignImage_(ev.heroImage,'Ảnh hero'), decorImage:sanitizeCampaignImage_(ev.decorImage,'Ảnh trang trí') };
}

function assertNoEventProductConflict_(events, candidate) {
  if (candidate.status === 'draft') return;
  var others = Array.isArray(events) ? events.slice() : [];
  var legacy = getLegacyBlackFridayEvent_(false);
  if (legacy) others.push(legacy);
  var start = candidate.startsAt.getTime(), end = candidate.endsAt.getTime();
  for (var i=0;i<others.length;i++) {
    var other = others[i];
    if (other.id === candidate.id || other.status === 'draft' || other.status === 'paused') continue;
    var otherStart = new Date(other.startsAt).getTime(), otherEnd = new Date(other.endsAt).getTime();
    if (!Number.isFinite(otherStart) || !Number.isFinite(otherEnd) || start > otherEnd || end < otherStart) continue;
    var overlap = candidate.productSkus.filter(function(sku){ return (other.productSkus || []).map(function(value){return String(value).toUpperCase();}).indexOf(String(sku).toUpperCase()) !== -1; });
    if (overlap.length) {
      if (other.id === 'legacy-black-friday') throw new Error('SKU Black Friday đã được giữ riêng theo cấu hình cũ trong khoảng thời gian này: ' + overlap.join(', ') + '. Hãy chọn SKU khác hoặc lịch khác.');
      throw new Error('Trùng sản phẩm và thời gian với sự kiện "' + other.name + '". SKU bị trùng: ' + overlap.join(', ') + '. Hãy đổi lịch hoặc bỏ các sản phẩm này.');
    }
  }
}

function findEventRowIndex_(sheet, eventId, map) {
  if (!eventId || sheet.getLastRow() <= 1) return -1;
  var count = sheet.getLastRow() - 1;
  var values = sheet.getRange(2,map['Event ID'],count,1).getValues();
  for (var i=0;i<values.length;i++) if (String(values[i][0] || '') === eventId) return i + 2;
  return -1;
}

function writeAdminEvent_(sheet, rowIndex, event, auth, map) {
  var fields = {
    'Event ID':event.id,'Tên sự kiện':event.name,'Mô tả':event.description,'Bắt đầu':event.startsAt,'Kết thúc':event.endsAt,
    'Loại giảm':event.discountType,'Giá trị giảm':event.discountValue,'Trạng thái':event.status,
    'Danh sách SKU JSON':JSON.stringify(event.productSkus),'Cập nhật lúc':new Date(),'Cập nhật bởi':auth.adminId || 'admin',
    'Theme ID':event.themeId,'Hero Image':event.heroImage,'Decor Image':event.decorImage
  };
  Object.keys(fields).forEach(function(header) { sheet.getRange(rowIndex,map[header]).setValue(fields[header]); });
}

function handleSaveAdminEvent_(ss, payload) {
  var auth=verifyActiveSession_(ss,String(payload.sessionToken || '').trim());
  if (!auth.valid) return jsonResponse_({status:'error',ok:false,code:'SESSION_EXPIRED',message:auth.message});
  var sheet = getEventsSheet_(ss);
  if (!sheet) throw new Error('Chưa có tab Events. Hãy chạy kiểm tra preflight và áp dụng migration có kiểm soát trước khi lưu. Black Friday cũ vẫn được giữ riêng.');
  var map = getEventHeaderMap_(sheet, true);
  var candidate=validateEventPayload_(payload.event);
  var events=readAdminEvents_(ss);
  assertNoEventProductConflict_(events,candidate);
  if (!candidate.id) candidate.id=Utilities.getUuid();
  var rowIndex=findEventRowIndex_(sheet,candidate.id,map);
  if (rowIndex < 2) rowIndex = sheet.getLastRow() + 1;
  writeAdminEvent_(sheet,rowIndex,candidate,auth,map);
  appendAdminLog_(ss,'Lưu sự kiện',candidate.id,'Lưu '+candidate.name+'; '+candidate.productSkus.length+' SKU');
  return jsonResponse_({status:'success',ok:true,eventId:candidate.id});
}

function handleSetAdminEventStatus_(ss, payload) {
  var auth=verifyActiveSession_(ss,String(payload.sessionToken || '').trim());
  if (!auth.valid) return jsonResponse_({status:'error',ok:false,code:'SESSION_EXPIRED',message:auth.message});
  var id=String(payload.eventId || '').trim(), status=String(payload.status || '').trim();
  if (!id || ['paused','scheduled'].indexOf(status)===-1) throw new Error('Trạng thái sự kiện không hợp lệ.');
  var events=readAdminEvents_(ss), ev=events.find(function(x){return x.id===id;});
  if (!ev) throw new Error('Không tìm thấy sự kiện cần cập nhật.');
  if (status==='scheduled') {
    var candidate=validateEventPayload_({id:ev.id,name:ev.name,description:ev.description,startsAt:ev.startsAt,endsAt:ev.endsAt,discountType:ev.discountType,discountValue:ev.discountValue,status:status,productSkus:ev.productSkus,themeId:ev.themeId,heroImage:ev.heroImage,decorImage:ev.decorImage});
    assertNoEventProductConflict_(events,candidate);
  }
  var sheet=getEventsSheet_(ss);
  var map=getEventHeaderMap_(sheet,false);
  var rowIndex=findEventRowIndex_(sheet,id,map);
  if (rowIndex < 2) throw new Error('Không tìm thấy dòng sự kiện cần cập nhật.');
  sheet.getRange(rowIndex,map['Trạng thái']).setValue(status);
  sheet.getRange(rowIndex,map['Cập nhật lúc']).setValue(new Date());
  appendAdminLog_(ss,'Đổi trạng thái sự kiện',id,'Trạng thái: '+status);
  return jsonResponse_({status:'success',ok:true});
}


// =====================================================================
// MỤC 1: QUẢN LÝ ĐƠN HÀNG, TÁCH TRẠNG THÁI TIỀN / LÀM HÀNG & SAO KÊ
// =====================================================================

function handleCreateOrder_(ss, payload, isManualAdmin) {
  ensureCoreSheetsExist_(ss);

  var orderCode = sanitizeText_(payload.orderCode) || generateServerOrderCode_('#PH');
  var idempotencyKey = sanitizeText_(payload.idempotencyKey || orderCode);

  var cachedResp = findIdempotentResponse_(ss, idempotencyKey);
  if (cachedResp) {
    return jsonResponse_(cachedResp);
  }

  var orderTime = sanitizeText_(payload.orderTime) || formatNowVn_();
  var customerName = sanitizeText_(payload.customerName || payload.name);
  var customerPhone = sanitizeText_(payload.customerPhone || payload.phone);
  var customerAddress = sanitizeText_(payload.customerAddress || payload.address);
  var customerType = sanitizeText_(payload.customerType || 'Giá Khách Lẻ');
  var itemsSummary = sanitizeText_(payload.itemsSummary);
  var bannerNote = sanitizeText_(payload.bannerNote) || 'Không';
  var paymentMethod = sanitizeText_(payload.paymentMethod || 'COD (Kiểm tra hàng rồi thanh toán)');
  var shippingType = sanitizeText_(payload.shippingType || 'local').toLowerCase();
  var orderSource = sanitizeText_(payload.orderSource || (isManualAdmin ? 'Tạo tại quầy (Admin)' : 'Giỏ hàng Website'));
  var deliveryDate = sanitizeText_(
    (payload.deliveryDate && payload.deliveryTime)
      ? (payload.deliveryDate + ' (' + payload.deliveryTime + ')')
      : (payload.deliveryDate || '')
  );

  if (!customerName || !customerPhone || !customerAddress) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      message: 'Thiếu thông tin khách hàng bắt buộc (Họ tên, SĐT hoặc Địa chỉ).'
    });
  }

  var rawItems = Array.isArray(payload.items) ? payload.items : [];
  var calc = recalculateOrderOnServer_(ss, {
    items: rawItems,
    customerType: customerType,
    shippingType: shippingType,
    clientSubtotal: parseVndNumber_(payload.subtotal),
    clientDiscount: parseVndNumber_(payload.discount),
    clientShippingFee: parseVndNumber_(payload.shippingFee),
    clientGrandTotal: parseVndNumber_(payload.grandTotal),
    isManualAdmin: isManualAdmin
  });

  if (!calc.valid) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      message: calc.errorMessage
    });
  }

  var note = sanitizeText_(payload.note) || 'Không';
  if (calc.hasPriceMismatch && !isManualAdmin) {
    var warnTag = 'LỆCH GIÁ CLIENT (' + formatVndServer_(calc.clientGrandTotal) + ' vs Server ' + formatVndServer_(calc.grandTotal) + ')';
    note = note === 'Không' ? warnTag : (warnTag + ' | ' + note);
  }

  var needVat = payload.needVat === true || String(payload.needVat || '').toLowerCase() === 'có';
  var vatCompany = needVat ? sanitizeText_(payload.vatCompany) : '';
  var vatTaxCode = needVat ? sanitizeText_(payload.vatTaxCode) : '';
  var vatEmail = needVat ? sanitizeText_(payload.vatEmail) : '';

  var statusText = sanitizeText_(payload.status) || 'Mới đặt - Chờ xác nhận';
  if (isManualAdmin && (!payload.status || payload.status === 'new')) {
    statusText = 'Mới đặt - Chờ xác nhận';
  }

  var explicitPayStatus = sanitizeText_(payload.paymentStatus || '');
  var paymentStatus = explicitPayStatus || mapInitialPaymentStatus_(statusText, paymentMethod, isManualAdmin);
  var paidAmountNum = parseVndNumber_(payload.paidAmount);
  if (paidAmountNum <= 0) {
    if (paymentStatus === 'paid' || paymentStatus === 'reconciled') {
      paidAmountNum = calc.grandTotal;
    } else if (paymentStatus === 'deposit_paid') {
      paidAmountNum = Math.round(calc.grandTotal * 0.3);
    }
  }
  var reconciledInfo = (paymentStatus === 'reconciled') ? ('Đã đối chiếu (' + formatNowVn_() + ')') : '';
  var nowStr = formatNowVn_();

  var calcHash = sha256Hex_(JSON.stringify({
    orderCode: orderCode,
    customerPhone: customerPhone,
    subtotal: calc.subtotal,
    discount: calc.discount,
    shippingFee: calc.shippingFee,
    grandTotal: calc.grandTotal,
    items: calc.normalizedItems
  }));

  var rowValues = [
    orderCode,
    orderTime,
    customerName,
    customerPhone,
    customerAddress,
    customerType,
    itemsSummary || 'Đơn tư vấn',
    bannerNote,
    calc.subtotal > 0 ? formatVndServer_(calc.subtotal) : '-',
    calc.discount > 0 ? formatVndServer_(calc.discount) : '-',
    calc.shippingFee > 0 ? formatVndServer_(calc.shippingFee) : '-',
    calc.grandTotal > 0 ? formatVndServer_(calc.grandTotal) : '-',
    paymentMethod,
    note,
    statusText,
    idempotencyKey,
    needVat ? 'Có' : 'Không',
    vatCompany,
    vatTaxCode,
    vatEmail,
    JSON.stringify(calc.normalizedItems),
    orderSource,
    deliveryDate,
    paymentStatus,
    paidAmountNum > 0 ? formatVndServer_(paidAmountNum) : '-',
    '-',
    'none',
    shippingType,
    calc.shippingFee > 0 ? formatVndServer_(calc.shippingFee) : '-',
    1,
    nowStr,
    isManualAdmin ? 'admin' : 'server',
    calcHash,
    reconciledInfo
  ];
  var ordersSheet = ss.getSheetByName(CONFIG.SHEETS.ORDERS);
  ordersSheet.appendRow(rowValues);

  var lastRow = ordersSheet.getLastRow();
  ordersSheet.getRange(lastRow, 4).setNumberFormat('@').setValue(String(customerPhone));
  if (vatTaxCode) {
    ordersSheet.getRange(lastRow, 19).setNumberFormat('@').setValue(String(vatTaxCode));
  }

  var successPayload = {
    status: 'success',
    ok: true,
    savedToSheet: true,
    orderCode: orderCode,
    orderTime: orderTime,
    grandTotal: calc.grandTotal,
    paymentStatus: paymentStatus,
    paidAmount: paidAmountNum,
    orderVersion: 1,
    message: 'Đã lưu đơn hàng thành công lên Google Sheets.'
  };

  saveIdempotentResponse_(ss, idempotencyKey, isManualAdmin ? 'createManualOrder' : 'createOrder', orderCode, successPayload);

  if (isManualAdmin) {
    appendAdminLog_(ss, 'Tạo đơn tại quầy', orderCode, customerName + ' - ' + formatVndServer_(calc.grandTotal) + ' (' + paymentStatus + ')');
  } else {
    sendOrderNotificationEmail_(ss, payload, orderCode, calc);
  }

  return jsonResponse_(successPayload);
}

function handleCheckPayment_(params) {
  var queryCode = sanitizeText_(params.orderCode || '');
  if (!queryCode) {
    return jsonResponse_({ status: 'success', ok: true, paid: false, paymentStatus: 'unpaid', paidAmount: 0, reconciled: false });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ordersSheet = ss.getSheetByName(CONFIG.SHEETS.ORDERS);
  if (!ordersSheet || ordersSheet.getLastRow() <= 1) {
    return jsonResponse_({ status: 'success', ok: true, paid: false, paymentStatus: 'unpaid', paidAmount: 0, reconciled: false });
  }

  var data = ordersSheet.getDataRange().getValues();
  var normQuery = queryCode.toUpperCase().replace(/[^A-Z0-9#-]/g, '');

  for (var i = data.length - 1; i >= 1; i--) {
    var rowCode = String(data[i][0] || '').trim().toUpperCase();
    var cleanRowCode = rowCode.replace(/[^A-Z0-9#-]/g, '');
    var statusText = String(data[i][14] || '').trim().toLowerCase();
    var paymentStatus = String(data[i][23] || '').trim().toLowerCase();
    var paidAmount = parseVndNumber_(data[i][24]);
    var reconciledRaw = String(data[i][33] || '').trim();

    if (rowCode && cleanRowCode === normQuery) {
      var isPaid =
        paymentStatus === 'reconciled' ||
        paymentStatus === 'paid' ||
        paymentStatus === 'deposit_paid' ||
        paidAmount > 0 ||
        statusText.indexOf('đã cọc') !== -1 ||
        statusText.indexOf('đã thanh toán') !== -1;

      var resolvedPayStatus = paymentStatus || (isPaid ? 'deposit_paid' : 'unpaid');
      var isReconciled = resolvedPayStatus === 'reconciled' || reconciledRaw.indexOf('Đã đối chiếu') !== -1;

      return jsonResponse_({
        status: 'success',
        ok: true,
        paid: isPaid,
        reconciled: isReconciled,
        orderCode: String(data[i][0] || ''),
        paymentStatus: resolvedPayStatus,
        paidAmount: paidAmount,
        statusText: String(data[i][14] || '')
      });
    }
  }

  return jsonResponse_({ status: 'success', ok: true, paid: false, paymentStatus: 'unpaid', paidAmount: 0, reconciled: false });
}

function handleGetOrders_(ss, payload) {
  var auth = verifyActiveSession_(ss, String(payload.sessionToken || '').trim());
  if (!auth.valid) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      code: 'SESSION_EXPIRED',
      message: auth.message
    });
  }

  ensureCoreSheetsExist_(ss);
  var ordersSheet = ss.getSheetByName(CONFIG.SHEETS.ORDERS);
  if (!ordersSheet || ordersSheet.getLastRow() <= 1) {
    return jsonResponse_({ status: 'success', ok: true, orders: [] });
  }

  var values = ordersSheet.getDataRange().getValues();
  var orders = [];

  for (var i = values.length - 1; i >= 1; i--) {
    var r = values[i];
    var orderCode = String(r[0] || '').trim();
    if (!orderCode) continue;

    var statusLabel = String(r[14] || 'Mới đặt - Chờ xác nhận').trim();
    var statusKey = mapStatusLabelToKey_(statusLabel);
    var itemsJsonRaw = String(r[20] || '').trim();
    var itemsList = [];
    if (itemsJsonRaw.indexOf('[') === 0) {
      try { itemsList = JSON.parse(itemsJsonRaw); } catch (e) { itemsList = []; }
    }

    var needVatStr = String(r[16] || '').trim().toLowerCase();
    var needVat = needVatStr === 'có' || needVatStr === 'true' || needVatStr === 'yes';

    var rawPayStatus = String(r[23] || '').trim().toLowerCase();
    var paidAmt = parseVndNumber_(r[24]);
    var reconciledText = String(r[33] || '').trim();
    if (!rawPayStatus) {
      if (reconciledText.indexOf('Đã đối chiếu') !== -1) rawPayStatus = 'reconciled';
      else if (statusLabel.toLowerCase().indexOf('hoàn thành') !== -1) rawPayStatus = 'paid';
      else if (statusLabel.toLowerCase().indexOf('cọc') !== -1 || paidAmt > 0) rawPayStatus = 'deposit_paid';
      else rawPayStatus = 'unpaid';
    }

    orders.push({
      orderCode: orderCode,
      orderTime: formatCellDateTime_(r[1]),
      customerName: String(r[2] || '').trim(),
      customerPhone: String(r[3] || '').trim(),
      customerAddress: String(r[4] || '').trim(),
      customerType: String(r[5] || 'Giá Khách Lẻ').trim(),
      itemsSummary: String(r[6] || '').trim(),
      bannerNote: String(r[7] || 'Không').trim(),
      subtotal: parseVndNumber_(r[8]),
      discount: parseVndNumber_(r[9]),
      shippingFee: parseVndNumber_(r[10]),
      grandTotal: parseVndNumber_(r[11]),
      paymentMethod: String(r[12] || 'COD').trim(),
      adminNotes: String(r[13] || '').trim(),
      status: statusLabel,
      statusKey: statusKey,
      idempotencyKey: String(r[15] || '').trim(),
      needVat: needVat,
      vatCompany: String(r[17] || '').trim(),
      vatTaxCode: String(r[18] || '').trim(),
      vatEmail: String(r[19] || '').trim(),
      itemsList: itemsList,
      orderSource: String(r[21] || '').trim(),
      deliveryDate: formatCellDateTime_(r[22]),
      paymentStatus: rawPayStatus,
      paidAmount: paidAmt,
      refundAmount: parseVndNumber_(r[25]),
      refundStatus: normalizeRefundStatusServer_(r[26]),
      shippingType: String(r[27] || '').trim(),
      actualShippingFee: parseVndNumber_(r[28]),
      orderVersion: Number(r[29] || 1),
      updatedAt: formatCellDateTime_(r[30]),
      updatedBy: String(r[31] || '').trim(),
      reconciledInfo: reconciledText
    });
  }

  return jsonResponse_({
    status: 'success',
    ok: true,
    orders: orders
  });
}

// Chuẩn hóa giá trị Refund Status lưu trên Google Sheets (cột AA): none | pending | refunded
function normalizeRefundStatusServer_(rawVal) {
  var s = String(rawVal || '').trim().toLowerCase();
  if (!s || s === 'none' || s === '-' || s.indexOf('không phát sinh') !== -1) return 'none';
  if (s === 'refunded' || s.indexOf('đã chuyển khoản hoàn') !== -1 || s.indexOf('đã hoàn') !== -1) return 'refunded';
  if (s === 'pending' || s.indexOf('chờ') !== -1 || s.indexOf('kế toán') !== -1) return 'pending';
  return 'none';
}

// Xác định số tiền thực tế khách đã thanh toán dựa trên cột Y (Paid Amount) và cột X (Payment Status)
function resolveEffectivePaidAmount_(row) {
  var grandTotal = parseVndNumber_(row[11]);
  var payStatus = String(row[23] || '').trim().toLowerCase();
  var paidCol = parseVndNumber_(row[24]);
  if (paidCol > 0) return paidCol;
  if (payStatus === 'paid' || payStatus === 'reconciled') return grandTotal;
  if (payStatus === 'deposit_paid') return Math.round(grandTotal * 0.3);
  return 0;
}


function handleUpdateOrderStatus_(ss, payload) {
  var auth = verifyActiveSession_(ss, String(payload.sessionToken || '').trim());
  if (!auth.valid) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      code: 'SESSION_EXPIRED',
      message: auth.message
    });
  }

  var targetCode = sanitizeText_(payload.orderCode);
  if (!targetCode) {
    return jsonResponse_({ status: 'error', ok: false, message: 'Thiếu mã đơn hàng cần cập nhật.' });
  }

  var ordersSheet = ss.getSheetByName(CONFIG.SHEETS.ORDERS);
  if (!ordersSheet || ordersSheet.getLastRow() <= 1) {
    return jsonResponse_({ status: 'error', ok: false, message: 'Không tìm thấy dữ liệu đơn hàng.' });
  }

  var data = ordersSheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var rowCode = String(data[i][0] || '').trim();
    if (rowCode === targetCode) {
      var rowNum = i + 1;
      var currentVersion = Number(data[i][29] || 1);

      // Bắt buộc expectedVersion để ngăn ghi đè dữ liệu cũ.
      if (payload.expectedVersion === undefined || payload.expectedVersion === null || String(payload.expectedVersion).trim() === '') {
        return jsonResponse_({ status: 'error', ok: false, code: 'MISSING_EXPECTED_VERSION', orderCode: targetCode, currentVersion: currentVersion, message: 'Thiếu phiên bản đơn hàng. Vui lòng đồng bộ lại trước khi thao tác.' });
      }
      var expectedVer = Number(payload.expectedVersion);
      if (!isFinite(expectedVer) || Math.floor(expectedVer) !== expectedVer || expectedVer < 1) {
        return jsonResponse_({ status: 'error', ok: false, code: 'INVALID_EXPECTED_VERSION', orderCode: targetCode, currentVersion: currentVersion, message: 'Phiên bản đơn hàng gửi lên không hợp lệ.' });
      }
      if (expectedVer !== currentVersion) {
        return jsonResponse_({ status: 'error', ok: false, code: 'VERSION_CONFLICT', orderCode: targetCode, currentVersion: currentVersion, message: 'Đơn hàng ' + targetCode + ' đã được cập nhật bởi thao tác khác (phiên bản hiện tại: v' + currentVersion + '). Vui lòng đồng bộ lại dữ liệu mới trước khi thao tác tiếp.' });
      }

      var newStatusKey = sanitizeText_(payload.status);
      var newStatusLabel = mapStatusKeyToLabel_(newStatusKey);
      var newAdminNotes = payload.adminNotes !== undefined ? sanitizeText_(payload.adminNotes) : String(data[i][13] || '');
      var nowStr = formatNowVn_();

      var updatedRefundAmount;
      var updatedRefundStatus;
      var existingRefundAmount = parseVndNumber_(data[i][25]);
      var existingRefundStatus = normalizeRefundStatusServer_(data[i][26]);
      var effectivePaidAmount = resolveEffectivePaidAmount_(data[i]);

      if (newStatusKey === 'cancelled' || payload.refundAmount !== undefined || payload.refundStatus !== undefined) {
        if (payload.refundAmount !== undefined) {
          var rawRef = Number(payload.refundAmount);
          if (isNaN(rawRef)) rawRef = parseVndNumber_(payload.refundAmount);
          if (rawRef < 0) {
            return jsonResponse_({ status: 'error', ok: false, code: 'INVALID_REFUND_AMOUNT', message: 'Số tiền hoàn không được âm.' });
          }
          updatedRefundAmount = Math.round(rawRef);
        } else {
          var refundMatch = newAdminNotes.match(/Hoàn dự kiến:\s*([\d.,]+)\s*đ/i);
          updatedRefundAmount = refundMatch ? parseVndNumber_(refundMatch[1]) : 0;
        }

        if (payload.refundStatus !== undefined) {
          updatedRefundStatus = normalizeRefundStatusServer_(payload.refundStatus);
        } else {
          updatedRefundStatus = normalizeRefundStatusServer_(newAdminNotes);
          if (updatedRefundStatus === 'none' && updatedRefundAmount > 0) updatedRefundStatus = 'pending';
        }

        if (effectivePaidAmount <= 0) {
          if (updatedRefundAmount > 0 || updatedRefundStatus === 'refunded') {
            return jsonResponse_({ status: 'error', ok: false, code: 'REFUND_ON_UNPAID_ORDER', message: 'Đơn hàng chưa ghi nhận thanh toán (Đã thu: 0 đ), không thể tạo khoản hoàn tiền.' });
          }
          updatedRefundAmount = 0;
          updatedRefundStatus = 'none';
        }

        if (updatedRefundAmount > effectivePaidAmount) {
          return jsonResponse_({ status: 'error', ok: false, code: 'REFUND_EXCEEDS_PAID', message: 'Số tiền hoàn vượt quá số tiền khách đã thanh toán (' + formatVndServer_(effectivePaidAmount) + ').' });
        }

        if (existingRefundStatus === 'refunded' && (updatedRefundStatus === 'refunded' || updatedRefundAmount !== existingRefundAmount)) {
          return jsonResponse_({ status: 'error', ok: false, code: 'DUPLICATE_REFUND', message: 'Đơn hàng này đã được hoàn tiền trước đó, không thể thao tác trùng lặp.' });
        }

        if (updatedRefundAmount === 0 && updatedRefundStatus !== 'none') {
          updatedRefundStatus = 'none';
        }
      }

      // Ghi dữ liệu vào đúng các cột Google Sheets (N=14, O=15, W=23, Z=26, AA=27, AD=30, AE=31, AF=32)
      ordersSheet.getRange(rowNum, 14).setValue(newAdminNotes || 'Không');
      ordersSheet.getRange(rowNum, 15).setValue(newStatusLabel);

      if (payload.deliveryDate !== undefined) {
        ordersSheet.getRange(rowNum, 23).setValue(sanitizeText_(payload.deliveryDate));
      }

      if (newStatusKey === 'cancelled' || payload.refundAmount !== undefined || payload.refundStatus !== undefined) {
        ordersSheet.getRange(rowNum, 26).setValue(updatedRefundAmount > 0 ? formatVndServer_(updatedRefundAmount) : '-');
        ordersSheet.getRange(rowNum, 27).setValue(updatedRefundStatus);
      }

      var nextVersion = currentVersion + 1;
      ordersSheet.getRange(rowNum, 30).setValue(nextVersion);
      ordersSheet.getRange(rowNum, 31).setValue(nowStr);
      ordersSheet.getRange(rowNum, 32).setValue('admin');

      var logDetail = 'Làm hàng: ' + newStatusLabel;
      if (newStatusKey === 'cancelled' || payload.refundAmount !== undefined || payload.refundStatus !== undefined) {
        logDetail += ' | Hoàn tiền: ' + formatVndServer_(updatedRefundAmount) + ' (' + updatedRefundStatus + ')';
      }
      appendAdminLog_(ss, 'Cập nhật tiến độ đơn', targetCode, logDetail);

      return jsonResponse_({
        status: 'success',
        ok: true,
        orderCode: targetCode,
        statusLabel: newStatusLabel,
        refundAmount: updatedRefundAmount,
        refundStatus: updatedRefundStatus,
        orderVersion: nextVersion,
        updatedAt: nowStr
      });
    }
  }

  return jsonResponse_({
    status: 'error',
    ok: false,
    message: 'Không tìm thấy đơn hàng ' + targetCode + ' trên Google Sheets.'
  });
}

function handleUpdateOrderPayment_(ss, payload) {
  var auth = verifyActiveSession_(ss, String(payload.sessionToken || '').trim());
  if (!auth.valid) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      code: 'SESSION_EXPIRED',
      message: auth.message
    });
  }

  var targetCode = sanitizeText_(payload.orderCode);
  if (!targetCode) {
    return jsonResponse_({ status: 'error', ok: false, message: 'Thiếu mã đơn hàng cần cập nhật thanh toán.' });
  }

  var ordersSheet = ss.getSheetByName(CONFIG.SHEETS.ORDERS);
  if (!ordersSheet || ordersSheet.getLastRow() <= 1) {
    return jsonResponse_({ status: 'error', ok: false, message: 'Không tìm thấy dữ liệu đơn hàng.' });
  }

  var data = ordersSheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var rowCode = String(data[i][0] || '').trim();
    if (rowCode === targetCode) {
      var rowNum = i + 1;
      var currentVersion = Number(data[i][29] || 1);

      // Bắt buộc expectedVersion để ngăn ghi đè dữ liệu cũ.
      if (payload.expectedVersion === undefined || payload.expectedVersion === null || String(payload.expectedVersion).trim() === '') {
        return jsonResponse_({ status: 'error', ok: false, code: 'MISSING_EXPECTED_VERSION', orderCode: targetCode, currentVersion: currentVersion, message: 'Thiếu phiên bản đơn hàng. Vui lòng đồng bộ lại trước khi thao tác.' });
      }
      var expectedVer = Number(payload.expectedVersion);
      if (!isFinite(expectedVer) || Math.floor(expectedVer) !== expectedVer || expectedVer < 1) {
        return jsonResponse_({ status: 'error', ok: false, code: 'INVALID_EXPECTED_VERSION', orderCode: targetCode, currentVersion: currentVersion, message: 'Phiên bản đơn hàng gửi lên không hợp lệ.' });
      }
      if (expectedVer !== currentVersion) {
        return jsonResponse_({ status: 'error', ok: false, code: 'VERSION_CONFLICT', orderCode: targetCode, currentVersion: currentVersion, message: 'Đơn hàng ' + targetCode + ' đã được cập nhật bởi thao tác khác (phiên bản hiện tại: v' + currentVersion + '). Vui lòng đồng bộ lại.' });
      }

      var newPaymentStatus = sanitizeText_(payload.paymentStatus || 'unpaid').toLowerCase();
      var allowedPaymentStatuses = ['unpaid', 'deposit_paid', 'paid', 'reconciled'];
      if (allowedPaymentStatuses.indexOf(newPaymentStatus) === -1) {
        return jsonResponse_({ status: 'error', ok: false, code: 'INVALID_PAYMENT_STATUS', message: 'Trạng thái thanh toán không hợp lệ.' });
      }

      var grandTotal = parseVndNumber_(data[i][11]);
      var paidAmount = parseVndNumber_(payload.paidAmount);
      if (paidAmount < 0) {
        return jsonResponse_({ status: 'error', ok: false, code: 'INVALID_PAID_AMOUNT', message: 'Số tiền đã thu không được âm.' });
      }

      if (newPaymentStatus === 'unpaid') {
        if (paidAmount > 0) {
          return jsonResponse_({ status: 'error', ok: false, code: 'PAYMENT_STATUS_AMOUNT_MISMATCH', message: 'Đơn chưa thanh toán không thể có số tiền đã thu lớn hơn 0.' });
        }
        paidAmount = 0;
      } else if (paidAmount <= 0) {
        if (newPaymentStatus === 'paid' || newPaymentStatus === 'reconciled') {
          paidAmount = grandTotal;
        } else if (newPaymentStatus === 'deposit_paid') {
          paidAmount = Math.round(grandTotal * 0.3);
        }
      }

      if (paidAmount > grandTotal) {
        return jsonResponse_({ status: 'error', ok: false, code: 'PAID_AMOUNT_EXCEEDS_TOTAL', message: 'Số tiền đã thu không được vượt tổng thanh toán của đơn hàng.' });
      }
      if (newPaymentStatus === 'paid' && paidAmount !== grandTotal) {
        return jsonResponse_({ status: 'error', ok: false, code: 'PAID_AMOUNT_MISMATCH', message: 'Trạng thái đã thanh toán đủ yêu cầu số tiền đã thu bằng tổng thanh toán.' });
      }
      if ((newPaymentStatus === 'deposit_paid' || newPaymentStatus === 'reconciled') && paidAmount <= 0 && grandTotal > 0) {
        return jsonResponse_({ status: 'error', ok: false, code: 'PAID_AMOUNT_REQUIRED', message: 'Cần nhập số tiền đã thu cho trạng thái thanh toán này.' });
      }

      var nowStr = formatNowVn_();
      var existingReconciled = String(data[i][33] || '').trim();
      var nextReconciled = existingReconciled;

      if (newPaymentStatus === 'reconciled') {
        nextReconciled = 'Đã đối chiếu sao kê (' + nowStr + ')';
      } else {
        nextReconciled = '';
      }

      ordersSheet.getRange(rowNum, 24).setValue(newPaymentStatus);
      ordersSheet.getRange(rowNum, 25).setValue(paidAmount > 0 ? formatVndServer_(paidAmount) : '-');
      ordersSheet.getRange(rowNum, 30).setValue(currentVersion + 1);
      ordersSheet.getRange(rowNum, 31).setValue(nowStr);
      ordersSheet.getRange(rowNum, 32).setValue('admin');
      ordersSheet.getRange(rowNum, 34).setValue(nextReconciled);

      if (payload.adminNotes !== undefined) {
        ordersSheet.getRange(rowNum, 14).setValue(sanitizeText_(payload.adminNotes) || 'Không');
      }

      appendAdminLog_(
        ss,
        'Cập nhật thanh toán',
        targetCode,
        'Trạng thái tiền: ' + newPaymentStatus + ' | Đã thu: ' + formatVndServer_(paidAmount)
      );

      return jsonResponse_({
        status: 'success',
        ok: true,
        orderCode: targetCode,
        paymentStatus: newPaymentStatus,
        paidAmount: paidAmount,
        reconciledInfo: nextReconciled,
        orderVersion: currentVersion + 1,
        updatedAt: nowStr
      });
    }
  }

  return jsonResponse_({
    status: 'error',
    ok: false,
    message: 'Không tìm thấy đơn hàng ' + targetCode + ' trên Google Sheets.'
  });
}

function handleCreateManualOrder_(ss, payload) {
  var auth = verifyActiveSession_(ss, String(payload.sessionToken || '').trim());
  if (!auth.valid) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      code: 'SESSION_EXPIRED',
      message: auth.message
    });
  }

  var statusLabel = mapStatusKeyToLabel_(sanitizeText_(payload.status || 'new'));
  var enrichedPayload = {};
  for (var k in payload) {
    if (Object.prototype.hasOwnProperty.call(payload, k)) {
      enrichedPayload[k] = payload[k];
    }
  }
  enrichedPayload.status = statusLabel;
  enrichedPayload.orderSource = sanitizeText_(payload.orderSource || 'Tạo tại quầy (Admin)');

  return handleCreateOrder_(ss, enrichedPayload, true);
}

// =====================================================================
// MỤC 2: ĐỒNG BỘ DANH MỤC SẢN PHẨM (TAB PRODUCTS)
// =====================================================================

function handleGetCatalog_(ss, isAdmin) {
  isAdmin = isAdmin === true;
  var prodSheet = ss.getSheetByName(CONFIG.SHEETS.PRODUCTS);
  if (!prodSheet || prodSheet.getLastRow() <= 1) {
    return jsonResponse_({
      status: 'success',
      ok: true,
      source: 'fallback',
      products: isAdmin ? FALLBACK_PRODUCTS : FALLBACK_PRODUCTS.filter(function(p) { return p.active; }).map(function(p) {
        return { sku: p.sku, name: p.name, category: p.category, dimensions: p.dimensions, active: p.active, retail: p.retail, tier: p.tier, note: p.note, image: p.image, badge: p.badge };
      }),
      catalog: isAdmin ? FALLBACK_PRODUCTS : FALLBACK_PRODUCTS.filter(function(p) { return p.active; }).map(function(p) {
        return { sku: p.sku, name: p.name, category: p.category, dimensions: p.dimensions, active: p.active, retail: p.retail, tier: p.tier, note: p.note, image: p.image, badge: p.badge };
      }),
      blackFriday: CONFIG.BLACK_FRIDAY,
      promotionSystemEnabled: getPublicActivePromotions_(ss).enabled,
      promotionEvents: getPublicActivePromotions_(ss).events
    });
  }

  var data = prodSheet.getDataRange().getValues();
  var products = [];

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var sku = String(row[0] || '').trim().toUpperCase();
    var name = String(row[1] || '').trim();
    if (!sku || !name) continue;

    var colC = row[2];
    var colCStr = String(colC === undefined || colC === null ? '' : colC).trim();
    var isShifted = colCStr !== '' &&
      colCStr.toUpperCase() !== 'TRUE' &&
      colCStr.toUpperCase() !== 'FALSE' &&
      colCStr !== '1' &&
      colCStr !== '0' &&
      /\d{4,}/.test(colCStr.replace(/[^\d]/g, ''));

    var isActive = true;
    var retail = 0;
    var wholesale = 0;
    var note = '';
    var tier = 'M';
    var image = '';
    var badge = '';

    if (isShifted) {
      isActive = true;
      retail = parseVndNumber_(row[2]);
      wholesale = parseVndNumber_(row[3]);
      note = String(row[5] || row[6] || '').trim();
      tier = String(row[6] || row[7] || 'M').trim().toUpperCase();
      image = String(row[7] || row[8] || '').trim();
      badge = String(row[8] || row[9] || '').trim();
    } else {
      isActive = colCStr === '' ||
        colC === true ||
        colCStr.toUpperCase() === 'TRUE' ||
        colCStr === '1' ||
        colCStr.toLowerCase() === 'hiện';
      retail = parseVndNumber_(row[3]);
      wholesale = parseVndNumber_(row[4]);
      note = String(row[6] || '').trim();
      tier = String(row[7] || 'M').trim().toUpperCase();
      image = String(row[8] || '').trim();
      badge = String(row[9] || '').trim();
    }

    if (!isAdmin && !isActive) continue;

    var fallbackMatch = findFallbackProduct_(sku);
    if (!image && fallbackMatch) image = fallbackMatch.image || '';
    if (!badge && fallbackMatch) badge = fallbackMatch.badge || '';
    if (!note && fallbackMatch) note = fallbackMatch.note || '';
    if (['S', 'M', 'L', 'XL'].indexOf(tier) === -1) {
      tier = fallbackMatch ? fallbackMatch.tier : 'M';
    }

    var category = fallbackMatch ? fallbackMatch.category : 'Bình & Chậu Hoa';
    var dimensions = fallbackMatch ? fallbackMatch.dimensions : note;
    if (note.indexOf('•') !== -1) {
      var parts = note.split('•');
      category = parts[0].trim() || category;
      dimensions = parts.slice(1).join('•').trim() || dimensions;
    }

    products.push({
      sku: sku,
      name: name,
      category: category,
      dimensions: dimensions,
      active: isActive,
      retail: retail || (fallbackMatch ? fallbackMatch.retail : 0),
      wholesale: isAdmin ? (wholesale || (fallbackMatch ? fallbackMatch.wholesale : 0)) : undefined,
      tier: tier,
      note: note,
      image: image,
      badge: badge
    });
  }

  return jsonResponse_({
    status: 'success',
    ok: true,
    source: 'sheets',
    products: products,
    catalog: products,
    blackFriday: CONFIG.BLACK_FRIDAY,
    promotionSystemEnabled: getPublicActivePromotions_(ss).enabled,
    promotionEvents: getPublicActivePromotions_(ss).events
  });
}

function handleGetAdminCatalog_(ss, payload) {
  var auth = verifyActiveSession_(ss, String(payload.sessionToken || '').trim());
  if (!auth.valid) {
    return jsonResponse_({ status: 'error', ok: false, code: 'SESSION_EXPIRED', message: auth.message });
  }
  return handleGetCatalog_(ss, true);
}

function handleSeedCatalog_(ss, payload) {
  var auth = verifyActiveSession_(ss, String(payload.sessionToken || '').trim());
  if (!auth.valid) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      code: 'SESSION_EXPIRED',
      message: auth.message
    });
  }

  var list = Array.isArray(payload.products) && payload.products.length > 0
    ? payload.products
    : FALLBACK_PRODUCTS;

  var prodSheet = getOrCreateSheet_(ss, CONFIG.SHEETS.PRODUCTS, PRODUCTS_HEADERS);
  prodSheet.clearContents();
  prodSheet.getRange(1, 1, 1, PRODUCTS_HEADERS.length).setValues([PRODUCTS_HEADERS]);
  prodSheet.getRange(1, 1, 1, PRODUCTS_HEADERS.length).setFontWeight('bold');
  prodSheet.setFrozenRows(1);

  var rows = [];
  for (var i = 0; i < list.length; i++) {
    var p = list[i];
    var sku = sanitizeText_(p.sku).toUpperCase();
    var name = sanitizeText_(p.name);
    if (!sku || !name) continue;
    var cat = sanitizeText_(p.category || 'Bình & Chậu Hoa');
    var dim = sanitizeText_(p.dimensions || '');
    var noteStr = sanitizeText_(p.note) || (dim ? (cat + ' • ' + dim) : cat);
    rows.push([
      sku,
      name,
      p.active !== false,
      formatVndServer_(parseVndNumber_(p.retail)).replace(' đ', ' ₫'),
      formatVndServer_(parseVndNumber_(p.wholesale)).replace(' đ', ' ₫'),
      '0%',
      noteStr,
      sanitizeText_(p.tier || 'M').toUpperCase(),
      String(p.image || '').trim(),
      sanitizeText_(p.badge || '')
    ]);
  }

  if (rows.length > 0) {
    prodSheet.getRange(2, 1, rows.length, 10).setValues(rows);
  }

  appendAdminLog_(ss, 'Đồng bộ danh mục', '-', 'Ghi ' + rows.length + ' mẫu hoa lên tab Products');

  return jsonResponse_({
    status: 'success',
    ok: true,
    count: rows.length,
    message: 'Đã đồng bộ ' + rows.length + ' mẫu hoa lên tab Products của Google Sheets!'
  });
}

function handleUpsertProduct_(ss, payload, mode) {
  var auth = verifyActiveSession_(ss, String(payload.sessionToken || '').trim());
  if (!auth.valid) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      code: 'SESSION_EXPIRED',
      message: auth.message
    });
  }

  var p = payload.product || {};
  var sku = sanitizeText_(p.sku).toUpperCase();
  var name = sanitizeText_(p.name);
  var retail = parseVndNumber_(p.retail);
  var wholesale = parseVndNumber_(p.wholesale);

  if (!sku || !name || retail <= 0 || wholesale <= 0) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      message: 'Thiếu thông tin sản phẩm bắt buộc (SKU, Tên, Giá lẻ, Giá sỉ).'
    });
  }

  var prodSheet = getOrCreateSheet_(ss, CONFIG.SHEETS.PRODUCTS, PRODUCTS_HEADERS);
  var cat = sanitizeText_(p.category || 'Bình & Chậu Hoa');
  var dim = sanitizeText_(p.dimensions || '');
  var noteStr = sanitizeText_(p.note) || (dim ? (cat + ' • ' + dim) : cat);
  var tier = sanitizeText_(p.tier || 'M').toUpperCase();
  var image = String(p.image || '').trim();
  var badge = sanitizeText_(p.badge || '');
  var isActive = p.active !== false;

  var rowValues = [
    sku,
    name,
    isActive,
    formatVndServer_(retail).replace(' đ', ' ₫'),
    formatVndServer_(wholesale).replace(' đ', ' ₫'),
    '0%',
    noteStr,
    tier,
    image,
    badge
  ];

  var data = prodSheet.getDataRange().getValues();
  var foundRow = -1;
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0] || '').trim().toUpperCase() === sku) {
      foundRow = i + 1;
      break;
    }
  }

  if (mode === 'add' && foundRow !== -1) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      message: 'Mã SKU ' + sku + ' đã tồn tại trên tab Products.'
    });
  }

  if (foundRow !== -1) {
    prodSheet.getRange(foundRow, 1, 1, 10).setValues([rowValues]);
    appendAdminLog_(ss, 'Cập nhật sản phẩm', sku, name + ' | Lẻ: ' + formatVndServer_(retail));
  } else {
    prodSheet.appendRow(rowValues);
    appendAdminLog_(ss, 'Thêm sản phẩm mới', sku, name + ' | Lẻ: ' + formatVndServer_(retail));
  }

  return jsonResponse_({
    status: 'success',
    ok: true,
    sku: sku,
    message: 'Đã lưu sản phẩm ' + sku + ' lên Google Sheets.'
  });
}

function handleToggleProductActive_(ss, payload) {
  var auth = verifyActiveSession_(ss, String(payload.sessionToken || '').trim());
  if (!auth.valid) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      code: 'SESSION_EXPIRED',
      message: auth.message
    });
  }

  var sku = sanitizeText_(payload.sku).toUpperCase();
  var nextActive = payload.active === true;
  if (!sku) {
    return jsonResponse_({ status: 'error', ok: false, message: 'Thiếu mã SKU sản phẩm.' });
  }

  var prodSheet = getOrCreateSheet_(ss, CONFIG.SHEETS.PRODUCTS, PRODUCTS_HEADERS);
  var data = prodSheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0] || '').trim().toUpperCase() === sku) {
      prodSheet.getRange(i + 1, 3).setValue(nextActive);
      appendAdminLog_(ss, nextActive ? 'Hiện sản phẩm' : 'Ẩn sản phẩm', sku, 'Active = ' + nextActive);
      return jsonResponse_({
        status: 'success',
        ok: true,
        sku: sku,
        active: nextActive
      });
    }
  }

  if (payload.product) {
    payload.product.active = nextActive;
    return handleUpsertProduct_(ss, payload, 'add');
  }

  return jsonResponse_({
    status: 'error',
    ok: false,
    message: 'Không tìm thấy mã sản phẩm ' + sku + ' trên tab Products.'
  });
}

function findFallbackProduct_(sku) {
  for (var i = 0; i < FALLBACK_PRODUCTS.length; i++) {
    if (FALLBACK_PRODUCTS[i].sku === sku) return FALLBACK_PRODUCTS[i];
  }
  return null;
}

// =====================================================================
// XÁC THỰC ĐĂNG NHẬP ADMIN & TÍNH GIÁ SERVER
// =====================================================================

function handleAdminLogin_(ss, payload) {
  ensureCoreSheetsExist_(ss);

  var cache = CacheService.getScriptCache();
  var failCount = Number(cache.get('admin_login_fails') || 0);
  if (failCount >= CONFIG.MAX_LOGIN_ATTEMPTS) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      code: 'RATE_LIMITED',
      message: 'Bạn đã nhập sai mật khẩu quá 5 lần. Vui lòng thử lại sau 15 phút.'
    });
  }

  var rawPin = String(payload.pin || '').trim();
  if (!rawPin) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      message: 'Vui lòng nhập mật khẩu quản trị.'
    });
  }

  var props = PropertiesService.getScriptProperties();
  var storedHash = props.getProperty('ADMIN_PIN_HASH');
  if (!storedHash) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      code: 'ADMIN_PIN_NOT_CONFIGURED',
      message: 'Chưa thiết lập mật khẩu quản trị. Chủ shop cần chạy hàm setAdminPin() trong Apps Script trước khi đăng nhập.'
    });
  }

  var inputHash = sha256Hex_(rawPin);
  if (inputHash !== storedHash) {
    var nextFails = failCount + 1;
    cache.put('admin_login_fails', String(nextFails), CONFIG.LOCKOUT_SECONDS);
    appendAdminLog_(ss, 'Đăng nhập thất bại', '-', 'Sai mật khẩu (lần ' + nextFails + '/' + CONFIG.MAX_LOGIN_ATTEMPTS + ')');
    return jsonResponse_({
      status: 'error',
      ok: false,
      code: 'UNAUTHORIZED',
      message: 'Mật khẩu quản trị không chính xác! (Còn ' + Math.max(0, CONFIG.MAX_LOGIN_ATTEMPTS - nextFails) + ' lần thử)'
    });
  }

  cache.remove('admin_login_fails');
  cleanupExpiredSessions_(ss);

  var rawToken = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  var tokenHash = sha256Hex_(rawToken);
  var nowMs = Date.now();
  var expiresAtMs = nowMs + CONFIG.SESSION_TTL_MS;
  var expiresIso = new Date(expiresAtMs).toISOString();

  var sessSheet = ss.getSheetByName(CONFIG.SHEETS.SESSIONS);
  sessSheet.appendRow([tokenHash, formatNowVn_(), expiresIso, 'active']);

  appendAdminLog_(ss, 'Đăng nhập', '-', 'Thành công');

  return jsonResponse_({
    status: 'success',
    ok: true,
    sessionToken: rawToken,
    expiresAt: expiresAtMs
  });
}

function handleValidateSession_(ss, payload) {
  var rawToken = String(payload.sessionToken || '').trim();
  var check = verifyActiveSession_(ss, rawToken);
  if (!check.valid) {
    return jsonResponse_({
      status: 'error',
      ok: false,
      code: 'SESSION_EXPIRED',
      message: check.message
    });
  }

  return jsonResponse_({
    status: 'success',
    ok: true,
    expiresAt: check.expiresAtMs
  });
}

function handleAdminLogout_(ss, payload) {
  var rawToken = String(payload.sessionToken || '').trim();
  if (rawToken) {
    var tokenHash = sha256Hex_(rawToken);
    var sessSheet = ss.getSheetByName(CONFIG.SHEETS.SESSIONS);
    if (sessSheet && sessSheet.getLastRow() > 1) {
      var data = sessSheet.getDataRange().getValues();
      for (var i = 1; i < data.length; i++) {
        if (String(data[i][0] || '').trim() === tokenHash) {
          sessSheet.getRange(i + 1, 4).setValue('revoked');
        }
      }
    }
  }
  appendAdminLog_(ss, 'Đăng xuất', '-', 'Chủ shop đăng xuất & thu hồi phiên');
  return jsonResponse_({ status: 'success', ok: true });
}

function verifyActiveSession_(ss, rawToken) {
  if (!rawToken) {
    return { valid: false, message: 'Thiếu mã phiên đăng nhập. Vui lòng đăng nhập lại.' };
  }

  var sessSheet = ss.getSheetByName(CONFIG.SHEETS.SESSIONS);
  if (!sessSheet || sessSheet.getLastRow() <= 1) {
    return { valid: false, message: 'Phiên đăng nhập không tồn tại hoặc đã hết hạn. Vui lòng đăng nhập lại.' };
  }

  var tokenHash = sha256Hex_(rawToken);
  var data = sessSheet.getDataRange().getValues();
  var nowMs = Date.now();

  for (var i = data.length - 1; i >= 1; i--) {
    var rowHash = String(data[i][0] || '').trim();
    if (rowHash === tokenHash) {
      var status = String(data[i][3] || '').trim().toLowerCase();
      var expRaw = data[i][2];
      var expMs = (expRaw instanceof Date) ? expRaw.getTime() : Date.parse(String(expRaw || ''));

      if (status !== 'active') {
        return { valid: false, message: 'Phiên đăng nhập đã bị thu hồi. Vui lòng đăng nhập lại.' };
      }
      if (!expMs || isNaN(expMs) || nowMs >= expMs) {
        return { valid: false, message: 'Phiên đăng nhập đã hết hạn (6 giờ). Vui lòng đăng nhập lại.' };
      }
      return { valid: true, expiresAtMs: expMs };
    }
  }

  return { valid: false, message: 'Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.' };
}

function isBlackFridayActiveServer_() {
  var bf = CONFIG.BLACK_FRIDAY;
  if (!bf || bf.enabled === false) return false;
  var now = Date.now();
  var start = new Date(bf.startsAt).getTime();
  var end = new Date(bf.endsAt).getTime();
  return now >= start && now <= end;
}

function calculateBlackFridayUnitPriceServer_(basePrice, isEligible) {
  var p = Math.max(0, Math.round(Number(basePrice) || 0));
  if (!isEligible || !isBlackFridayActiveServer_()) {
    return { unitPrice: p, isDiscounted: false, discountAmount: 0 };
  }
  var rate = (CONFIG.BLACK_FRIDAY && CONFIG.BLACK_FRIDAY.discountRate) || 0.30;
  var discounted = Math.round(p * (1 - rate));
  return { unitPrice: discounted, isDiscounted: true, discountAmount: p - discounted };
}

function getProductCatalogMap_(ss) {
  var map = {};
  for (var k = 0; k < FALLBACK_PRODUCTS.length; k++) {
    var p = FALLBACK_PRODUCTS[k];
    map[p.sku] = {
      sku: p.sku,
      name: p.name,
      active: true,
      retail: p.retail,
      wholesale: p.wholesale,
      tier: p.tier
    };
  }

  var prodSheet = ss.getSheetByName(CONFIG.SHEETS.PRODUCTS);
  if (prodSheet && prodSheet.getLastRow() > 1) {
    var data = prodSheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      var sku = String(data[i][0] || '').trim().toUpperCase();
      if (!sku) continue;
      var colCStr = String(data[i][2] === undefined || data[i][2] === null ? '' : data[i][2]).trim();
      var isShifted = colCStr !== '' &&
        colCStr.toUpperCase() !== 'TRUE' &&
        colCStr.toUpperCase() !== 'FALSE' &&
        /\d{4,}/.test(colCStr.replace(/[^\d]/g, ''));

      if (isShifted) {
        map[sku] = {
          sku: sku,
          name: String(data[i][1] || (map[sku] ? map[sku].name : sku)).trim(),
          active: true,
          retail: parseVndNumber_(data[i][2]) || (map[sku] ? map[sku].retail : 0),
          wholesale: parseVndNumber_(data[i][3]) || (map[sku] ? map[sku].wholesale : 0),
          tier: String(data[i][6] || (map[sku] ? map[sku].tier : 'M')).trim().toUpperCase()
        };
      } else {
        var isActive = data[i][2] === true || colCStr.toUpperCase() === 'TRUE' || colCStr === '';
        map[sku] = {
          sku: sku,
          name: String(data[i][1] || (map[sku] ? map[sku].name : sku)).trim(),
          active: isActive,
          retail: parseVndNumber_(data[i][3]) || (map[sku] ? map[sku].retail : 0),
          wholesale: parseVndNumber_(data[i][4]) || (map[sku] ? map[sku].wholesale : 0),          tier: String(data[i][7] || (map[sku] ? map[sku].tier : 'M')).trim().toUpperCase()
        };
      }
    }
  }
  return map;
}

function recalculateOrderOnServer_(ss, opts) {
  var items = opts.items;
  var customerType = opts.customerType;
  var shippingType = opts.shippingType;
  var clientSubtotal = opts.clientSubtotal;
  var clientDiscount = opts.clientDiscount;
  var clientShippingFee = opts.clientShippingFee;
  var clientGrandTotal = opts.clientGrandTotal;
  var isManualAdmin = opts.isManualAdmin;

  if (isManualAdmin) {
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return { valid: false, errorMessage: 'Đơn tạo tại quầy cần có từ 1 đến 50 dòng sản phẩm.' };
    }

    var manualSubtotal = 0;
    var manualItems = [];

    for (var mi = 0; mi < items.length; mi++) {
      var manualItem = items[mi] || {};
      var manualSku = String(manualItem.sku || 'MANUAL').trim().toUpperCase();
      var manualQty = Math.floor(Number(manualItem.qty) || 0);
      var manualUnitPrice = parseVndNumber_(manualItem.unitPrice);

      if (!/^[A-Z0-9_-]{1,32}$/.test(manualSku) ||
          manualQty < 1 || manualQty > 1000 ||
          manualUnitPrice < 0) {
        return { valid: false, errorMessage: 'SKU, số lượng hoặc đơn giá sản phẩm tại quầy không hợp lệ.' };
      }

      var calculatedLineTotal = manualUnitPrice * manualQty;
      var hasExplicitLineTotal = manualItem.lineTotal !== undefined &&
        manualItem.lineTotal !== null && String(manualItem.lineTotal).trim() !== '';
      var manualLineTotal = hasExplicitLineTotal
        ? parseVndNumber_(manualItem.lineTotal)
        : calculatedLineTotal;

      // Frontend hiện gửi unitPrice đã làm tròn và lineTotal chính xác.
      // Chấp nhận sai số làm tròn tối đa 1 đồng trên mỗi đơn vị, không chấp nhận
      // lineTotal lệch lớn khỏi đơn giá × số lượng.
      if (manualLineTotal < 0 ||
          !isFinite(manualLineTotal) ||
          manualLineTotal > 100000000000 ||
          Math.abs(manualLineTotal - calculatedLineTotal) > manualQty) {
        return { valid: false, errorMessage: 'Thành tiền sản phẩm tại quầy không khớp đơn giá và số lượng.' };
      }

      manualSubtotal += manualLineTotal;
      if (!isFinite(manualSubtotal) || manualSubtotal > 100000000000) {
        return { valid: false, errorMessage: 'Tạm tính đơn tại quầy vượt giới hạn hợp lệ.' };
      }

      var manualTier = String(manualItem.shippingTier || 'M').trim().toUpperCase();
      if (['S', 'M', 'L', 'XL'].indexOf(manualTier) === -1) manualTier = 'M';

      manualItems.push({
        sku: manualSku,
        name: sanitizeText_(manualItem.name || manualSku).slice(0, 200),
        qty: manualQty,
        originalPrice: manualUnitPrice,
        isBfDiscount: false,
        discountRate: 0,
        unitPrice: manualUnitPrice,
        lineTotal: manualLineTotal,
        shippingTier: manualTier,
        isCustomManualPrice: true
      });
    }

    if (Math.abs(manualSubtotal - parseVndNumber_(clientSubtotal)) > 0) {
      return { valid: false, errorMessage: 'Tạm tính đơn tại quầy không khớp tổng thành tiền các sản phẩm.' };
    }

    var manualDiscount = parseVndNumber_(clientDiscount);
    var manualShipping = parseVndNumber_(clientShippingFee);
    if (manualDiscount < 0 || manualShipping < 0) {
      return { valid: false, errorMessage: 'Chiết khấu và phí vận chuyển không được âm.' };
    }
    if (manualDiscount > manualSubtotal) {
      return { valid: false, errorMessage: 'Chiết khấu đơn tại quầy không được vượt quá tạm tính.' };
    }

    var manualGrandTotal = Math.max(0, manualSubtotal - manualDiscount + manualShipping);
    return {
      valid: true,
      subtotal: manualSubtotal,
      discount: manualDiscount,
      shippingFee: manualShipping,
      grandTotal: manualGrandTotal,
      clientGrandTotal: clientGrandTotal,
      hasPriceMismatch: Math.abs(manualGrandTotal - clientGrandTotal) > 1000,
      normalizedItems: manualItems,
      totalSaved: 0
    };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { valid: false, errorMessage: 'Đơn hàng cần có ít nhất một sản phẩm hợp lệ.' };
  }

  var catalog = getProductCatalogMap_(ss);
  var activePromotionsBySku = getActivePromotionsMap_(ss);
  var isWholesale = String(customerType || '').toLowerCase().indexOf('sỉ') !== -1;
  var isBfActive = isBlackFridayActiveServer_();
  var subtotal = 0;
  var totalBfSaved = 0;
  var hasBlackFridayItems = false;
  var normalizedItems = [];
  var expandedTiers = [];

  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var sku = String(it.sku || '').trim().toUpperCase();
    var qty = Math.max(1, Math.floor(Number(it.qty) || 1));
    var prod = catalog[sku];

    if (!prod) {
      return { valid: false, errorMessage: 'Mã sản phẩm không tồn tại trong hệ thống: ' + sku };
    }
    if (!prod.active) {
      return { valid: false, errorMessage: 'Sản phẩm [' + sku + '] ' + prod.name + ' hiện đang tạm ngưng kinh doanh.' };
    }

    var basePrice = isWholesale ? prod.wholesale : prod.retail;
    var activePromotion = activePromotionsBySku[sku] || null;
    var bfCalc = calculateEventPromotionPriceServer_(basePrice, activePromotion);
    var unitPrice = bfCalc.unitPrice;
    var lineTotal = unitPrice * qty;
    var lineSaved = bfCalc.discountAmount * qty;

    subtotal += lineTotal;
    totalBfSaved += lineSaved;
    var isBfDiscount = isBlackFridayCampaignEvent_(activePromotion) && bfCalc.isDiscounted;
    if (isBfDiscount) hasBlackFridayItems = true;

    normalizedItems.push({
      sku: prod.sku,
      name: prod.name,
      qty: qty,
      originalPrice: basePrice,
      isBfDiscount: isBfDiscount,
      isPromotionDiscount: bfCalc.isDiscounted,
      promotionId: bfCalc.promotionId || '',
      promotionName: bfCalc.promotionName || '',
      promotionThemeId: activePromotion && activePromotion.themeId ? activePromotion.themeId : '',
      discountRate: bfCalc.discountRate || 0,
      discountAmount: bfCalc.discountAmount || 0,
      unitPrice: unitPrice,
      lineTotal: lineTotal,
      shippingTier: prod.tier
    });

    for (var q = 0; q < qty; q++) {
      expandedTiers.push(prod.tier || 'M');
    }
  }

  if (isWholesale && subtotal < CONFIG.WHOLESALE_MIN_SUBTOTAL) {
    return {
      valid: false,
      errorMessage: 'Đơn hàng giá sỉ yêu cầu tổng tiền sản phẩm tối thiểu 2.000.000đ.'
    };
  }

  var discountRate = 0;

  // Chỉ Black Friday không cộng dồn với chiết khấu bậc thang.
  // Các chiến dịch mùa vụ khác không bị nhận nhầm là Black Friday.
  if (!hasBlackFridayItems) {
    if (isWholesale) {
      if (subtotal >= 10000000) discountRate = 0.10;
      else if (subtotal >= 5000000) discountRate = 0.05;
    } else if (subtotal >= 3000000) {
      discountRate = 0.05;
    }
  }
  var discount = Math.round(subtotal * discountRate);

  var RATE_TABLE = {
    local: { S: { base: 20000, extra: 3000 }, M: { base: 25000, extra: 5000 }, L: { base: 35000, extra: 10000 }, XL: { base: 45000, extra: 15000 } },
    bus:   { S: { base: 30000, extra: 8000 }, M: { base: 40000, extra: 15000 }, L: { base: 65000, extra: 25000 }, XL: { base: 90000, extra: 40000 } },
    north: { S: { base: 30000, extra: 5000 }, M: { base: 45000, extra: 15000 }, L: { base: 75000, extra: 35000 }, XL: { base: 115000, extra: 60000 } },
    far:   { S: { base: 35000, extra: 8000 }, M: { base: 60000, extra: 20000 }, L: { base: 105000, extra: 50000 }, XL: { base: 155000, extra: 85000 } }
  };
  var TIER_RANK = { S: 1, M: 2, L: 3, XL: 4 };
  var activeRates = RATE_TABLE[shippingType] || RATE_TABLE.local;

  expandedTiers.sort(function(a, b) {
    return (TIER_RANK[b] || 2) - (TIER_RANK[a] || 2);
  });
  var primaryTier = expandedTiers[0] || 'M';
  var rawShipping = activeRates[primaryTier].base;
  for (var j = 1; j < expandedTiers.length; j++) {
    var t = expandedTiers[j] || 'M';
    rawShipping += activeRates[t].extra;
  }

  var shippingFee = rawShipping;
  if (isWholesale && subtotal >= 10000000) {
    shippingFee = 0;
  } else if (shippingType === 'local' && ((!isWholesale && subtotal >= 1500000) || (isWholesale && subtotal >= 2000000))) {
    shippingFee = 0;
  } else if (!isWholesale && subtotal >= 2000000) {
    shippingFee = Math.max(0, rawShipping - 50000);
  }

  var grandTotal = Math.max(0, subtotal - discount + shippingFee);
  var hasPriceMismatch = Math.abs(grandTotal - clientGrandTotal) > 1000;

  return {
    valid: true,
    subtotal: subtotal,
    discount: discount,
    shippingFee: shippingFee,
    grandTotal: grandTotal,
    clientGrandTotal: clientGrandTotal,
    hasPriceMismatch: hasPriceMismatch,
    normalizedItems: normalizedItems,
    totalSaved: totalBfSaved
  };
}

function ensureCoreSheetsExist_(ss) {
  if (!ss.getSheetByName(CONFIG.SHEETS.ORDERS) || !ss.getSheetByName(CONFIG.SHEETS.SESSIONS)) {
    setupSheets();
  }
}

function getOrCreateSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0 && headers && headers.length > 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

function findIdempotentResponse_(ss, idempotencyKey) {
  if (!idempotencyKey) return null;
  var sheet = ss.getSheetByName(CONFIG.SHEETS.IDEMPOTENCY);
  if (!sheet || sheet.getLastRow() <= 1) return null;
  var data = sheet.getDataRange().getValues();
  for (var i = data.length - 1; i >= 1; i--) {
    if (String(data[i][0] || '').trim() === idempotencyKey) {
      var rawJson = String(data[i][3] || '').trim();
      if (rawJson) {
        try { return JSON.parse(rawJson); } catch (e) { return null; }
      }
    }
  }
  return null;
}

function saveIdempotentResponse_(ss, idempotencyKey, action, orderCode, responseObj) {
  if (!idempotencyKey) return;
  var sheet = ss.getSheetByName(CONFIG.SHEETS.IDEMPOTENCY);
  if (!sheet) return;
  sheet.appendRow([
    idempotencyKey,
    action,
    orderCode,
    JSON.stringify(responseObj),
    formatNowVn_()
  ]);
}

function cleanupExpiredSessions_(ss) {
  var sessSheet = ss.getSheetByName(CONFIG.SHEETS.SESSIONS);
  if (!sessSheet || sessSheet.getLastRow() <= 20) return;
  var data = sessSheet.getDataRange().getValues();
  var nowMs = Date.now();
  for (var i = data.length - 1; i >= 1; i--) {
    var status = String(data[i][3] || '').trim().toLowerCase();
    var expRaw = data[i][2];
    var expMs = (expRaw instanceof Date) ? expRaw.getTime() : Date.parse(String(expRaw || ''));
    if (status !== 'active' || !expMs || nowMs >= expMs) {
      sessSheet.deleteRow(i + 1);
    }
  }
}

function appendAdminLog_(ss, actionName, orderCode, detail) {
  try {
    var logSheet = ss.getSheetByName(CONFIG.SHEETS.LOG);
    if (!logSheet) return;
    logSheet.appendRow([formatNowVn_(), actionName, orderCode || '-', detail || '']);
  } catch (ignore) {}
}

function sendOrderNotificationEmail_(ss, payload, orderCode, calc) {
  try {
    var props = PropertiesService.getScriptProperties();
    var recipient = sanitizeText_(props.getProperty('ORDER_NOTIFICATION_EMAIL'));
    if (!recipient) {
      var owner = ss.getOwner();
      recipient = owner ? owner.getEmail() : '';
    }
    if (!recipient || recipient.indexOf('@') === -1) return;

    var subject = '[Aurelia Floral] Đơn hàng mới ' + String(orderCode || '').replace(/[\r\n]/g, ' ').slice(0, 80);
    var customerName = sanitizeText_(payload.customerName || payload.name);
    var customerPhone = sanitizeText_(payload.customerPhone || payload.phone);
    var customerAddress = sanitizeText_(payload.customerAddress || payload.address);
    var itemsSummary = sanitizeText_(payload.itemsSummary || 'Đơn tư vấn');
    var bannerNote = sanitizeText_(payload.bannerNote || 'Không');
    var paymentMethod = sanitizeText_(payload.paymentMethod || 'Chưa xác định');
    var customerType = sanitizeText_(payload.customerType || 'Giá Khách Lẻ');
    var note = sanitizeText_(payload.note || payload.adminNotes || 'Không');
    var orderTime = sanitizeText_(payload.orderTime || formatNowVn_());
    var shippingFee = formatVndServer_(calc.shippingFee || 0);
    var subtotal = formatVndServer_(calc.subtotal || 0);
    var discount = formatVndServer_(calc.discount || 0);
    var grandTotal = formatVndServer_(calc.grandTotal || 0);
    var safeCode = htmlEscapeServer_(orderCode);
    var safeName = htmlEscapeServer_(customerName || 'Khách hàng');
    var safePhone = htmlEscapeServer_(customerPhone || 'Chưa có');
    var safeAddress = htmlEscapeServer_(customerAddress || 'Chưa có');
    var safeItems = htmlEscapeServer_(itemsSummary);
    var safeBanner = htmlEscapeServer_(bannerNote);
    var safePayment = htmlEscapeServer_(paymentMethod);
    var safeCustomerType = htmlEscapeServer_(customerType);
    var safeNote = htmlEscapeServer_(note);
    var safeOrderTime = htmlEscapeServer_(orderTime);

    var body = 'Đơn hàng mới ' + orderCode + '\n' +
        'Khách: ' + customerName + ' (' + customerPhone + ')\n' +
        'Địa chỉ: ' + customerAddress + '\n' +
        'Sản phẩm: ' + itemsSummary + '\n' +
        'Tạm tính: ' + subtotal + ' | Chiết khấu: ' + discount + ' | Phí ship: ' + shippingFee + '\n' +
        'TỔNG CỘNG: ' + grandTotal + '\n' +
        'Thanh toán: ' + paymentMethod + '\n' +
        'Ghi chú: ' + note;

    var htmlBody = '' +
      '<div style="margin:0;padding:24px 12px;background:#f5f3ef;font-family:Arial,Helvetica,sans-serif;color:#263244;line-height:1.55;">' +
      '<div style="max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #e5dfd4;border-radius:16px;overflow:hidden;">' +
      '<div style="padding:26px 30px;background:#0b192c;color:#ffffff;">' +
      '<div style="font-size:12px;letter-spacing:2px;color:#d4b26a;font-weight:bold;text-transform:uppercase;">AURELIA FLORAL</div>' +
      '<div style="font-size:24px;font-weight:bold;margin-top:5px;">Có đơn hàng mới</div>' +
      '<div style="font-size:14px;color:#dbe3ee;margin-top:5px;">Đơn hàng <strong style="color:#f0d28d;">' + safeCode + '</strong></div>' +
      '</div>' +
      '<div style="padding:24px 30px;">' +
      '<div style="padding:14px 16px;background:#fbf8f1;border:1px solid #eadfca;border-radius:10px;margin-bottom:18px;">' +
      '<div style="font-size:12px;color:#8b6a2d;text-transform:uppercase;font-weight:bold;letter-spacing:.6px;">Thông tin khách hàng</div>' +
      '<div style="font-size:18px;font-weight:bold;color:#0b192c;margin-top:5px;">' + safeName + '</div>' +
      '<div style="font-size:14px;margin-top:5px;">SĐT/Zalo: <strong>' + safePhone + '</strong></div>' +
      '<div style="font-size:14px;">Địa chỉ: ' + safeAddress + '</div>' +
      '<div style="font-size:13px;color:#697586;margin-top:4px;">Phân loại: ' + safeCustomerType + ' · Đặt lúc: ' + safeOrderTime + '</div>' +
      '</div>' +
      '<div style="font-size:12px;color:#8b6a2d;text-transform:uppercase;font-weight:bold;letter-spacing:.6px;margin-bottom:7px;">Chi tiết đơn hàng</div>' +
      '<div style="border:1px solid #e5dfd4;border-radius:10px;overflow:hidden;">' +
      '<div style="padding:14px 16px;font-size:15px;color:#263244;">' + safeItems + '</div>' +
      '<div style="border-top:1px solid #eee8de;padding:9px 16px;font-size:13px;color:#5d6877;">Biển chúc mừng: ' + safeBanner + '</div>' +
      '</div>' +
      '<table role="presentation" style="width:100%;border-collapse:collapse;margin-top:18px;font-size:14px;">' +
      '<tr><td style="padding:5px 0;color:#697586;">Tạm tính</td><td style="padding:5px 0;text-align:right;">' + subtotal + '</td></tr>' +
      '<tr><td style="padding:5px 0;color:#697586;">Chiết khấu</td><td style="padding:5px 0;text-align:right;">' + discount + '</td></tr>' +
      '<tr><td style="padding:5px 0;color:#697586;">Phí vận chuyển</td><td style="padding:5px 0;text-align:right;">' + shippingFee + '</td></tr>' +
      '<tr><td colspan="2" style="border-top:1px solid #ded8ce;padding-top:12px;"></td></tr>' +
      '<tr><td style="padding:0;color:#0b192c;font-size:17px;font-weight:bold;">TỔNG CỘNG</td><td style="padding:0;text-align:right;color:#b14b3c;font-size:19px;font-weight:bold;">' + grandTotal + '</td></tr>' +
      '</table>' +
      '<div style="margin-top:18px;padding:13px 15px;background:#eef4f1;border-left:4px solid #5c7c6e;border-radius:6px;font-size:14px;">' +
      '<strong>Thanh toán:</strong> ' + safePayment + '<br><strong>Ghi chú:</strong> ' + safeNote +
      '</div>' +
      '</div>' +
      '<div style="padding:16px 30px;background:#faf9f6;border-top:1px solid #eee8de;color:#78808c;font-size:12px;">Email tự động từ hệ thống Aurelia Floral — Trần Tài.</div>' +
      '</div></div>';

    MailApp.sendEmail({
      to: recipient,
      subject: subject,
      body: body,
      htmlBody: htmlBody,
      name: 'Aurelia Floral'
    });
  } catch (ignore) {}
}

function mapStatusKeyToLabel_(key) {
  var map = {
    new: 'Mới đặt - Chờ xác nhận',
    deposit_paid: 'Đã nhận cọc 30%',
    crafting: 'Đang cắm hoa / In biển',
    shipping: 'Đang giao xe / Bưu cục',
    completed: 'Đã hoàn thành',
    cancelled: 'Đã hủy đơn'
  };
  return map[key] || key || 'Mới đặt - Chờ xác nhận';
}

function mapStatusLabelToKey_(label) {
  var s = String(label || '').trim().toLowerCase();
  if (s === 'new' || s === 'deposit_paid' || s === 'crafting' || s === 'shipping' || s === 'completed' || s === 'cancelled') return s;
  if (s.indexOf('hủy') !== -1 || s.indexOf('huy') !== -1) return 'cancelled';
  if (s.indexOf('hoàn thành') !== -1 || s.indexOf('đã giao') !== -1) return 'completed';
  if (s.indexOf('đang giao') !== -1 || s.indexOf('gửi xe') !== -1 || s.indexOf('bưu cục') !== -1) return 'shipping';
  if (s.indexOf('cắm') !== -1 || s.indexOf('đóng gói') !== -1 || s.indexOf('in biển') !== -1) return 'crafting';
  if (s.indexOf('cọc') !== -1 || s.indexOf('đã thanh toán') !== -1) return 'deposit_paid';
  return 'new';
}

function mapInitialPaymentStatus_(statusText, paymentMethod, isManualAdmin) {
  var s = String(statusText || '').toLowerCase();
  var p = String(paymentMethod || '').toLowerCase();
  if (isManualAdmin) {
    if (p.indexOf('100%') !== -1 || p.indexOf('đủ') !== -1 || p.indexOf('tiền mặt') !== -1) return 'paid';
    if (p.indexOf('cọc') !== -1) return 'deposit_paid';
    return 'unpaid';
  }
  if (s.indexOf('hoàn thành') !== -1) return 'paid';
  if (s.indexOf('cọc') !== -1) return 'deposit_paid';
  return 'unpaid';
}

function parseVndNumber_(val) {
  if (typeof val === 'number' && isFinite(val)) return Math.round(val);
  var str = String(val || '').trim();
  if (!str || str === '-') return 0;
  var digits = str.replace(/[^\d-]/g, '');
  var num = Number(digits);
  return isFinite(num) ? Math.round(num) : 0;
}

function formatVndServer_(amount) {
  var num = Math.max(0, Math.round(Number(amount) || 0));
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' đ';
}

function sanitizeText_(val) {
  if (val === undefined || val === null) return '';
  return String(val).replace(/[<>]/g, '').trim();
}

function htmlEscapeServer_(val) {
  return String(val === undefined || val === null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatNowVn_() {
  return Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
}

function formatCellDateTime_(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return Utilities.formatDate(val, CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
  }
  return String(val).trim();
}

function generateServerOrderCode_(prefix) {
  var now = new Date();
  var d = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyMMdd');
  var t = Utilities.formatDate(now, CONFIG.TIMEZONE, 'HHmmss');
  var r = Math.floor(100 + Math.random() * 900);
  return (prefix || '#PH') + '-' + d + '-' + t + '-' + r;
}

function sha256Hex_(input) {
  var rawBytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(input),
    Utilities.Charset.UTF_8
  );
  var hex = '';
  for (var i = 0; i < rawBytes.length; i++) {
    var v = rawBytes[i] < 0 ? rawBytes[i] + 256 : rawBytes[i];
    hex += ('0' + v.toString(16)).slice(-2);
  }
  return hex;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
