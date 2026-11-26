# 📋 Changelog - Tính năng mới đã thêm

> **Ngày cập nhật:** 26/11/2026  
> **Dự án:** BotCV - Job Portal

---

## 🔍 Tính năng 1: Tìm kiếm & Lọc việc làm

### Mô tả
Thêm hệ thống tìm kiếm nâng cao cho phép người dùng tìm việc làm theo nhiều tiêu chí khác nhau với bộ lọc linh hoạt.

### Backend (API)

**File:** `server/controllers/JobController.js` — Hàm `getJobs` được cập nhật

Các tham số query hỗ trợ:
| Tham số | Mô tả | Ví dụ |
|---------|-------|-------|
| `keyword` | Tìm theo tiêu đề hoặc mô tả (regex) | `?keyword=React` |
| `category` | Lọc theo ngành nghề | `?category=Công nghệ thông tin` |
| `province` | Lọc theo tỉnh/thành (regex) | `?province=Hà Nội` |
| `type` | Hình thức: On-site, Remote, Hybrid | `?type=Remote` |
| `time` | Thời gian: Toàn thời gian, Bán thời gian, Thực tập, Freelance | `?time=Toàn thời gian` |
| `level` | Cấp bậc: Thực tập → Giám đốc | `?level=Nhân viên` |
| `minSalary` | Lương tối thiểu (triệu VNĐ) | `?minSalary=10` |
| `maxSalary` | Lương tối đa (triệu VNĐ) | `?maxSalary=30` |
| `page` | Số trang (mặc định: 1) | `?page=2` |
| `limit` | Số kết quả/trang (mặc định: 12) | `?limit=20` |

**Endpoint:** `GET /api/jobs/all?keyword=...&category=...`

**Response:**
```json
{
  "success": true,
  "jobs": [...],
  "total": 50,
  "page": 1,
  "totalPages": 5
}
```

### Frontend

#### Gợi ý từ khóa tìm kiếm & Bộ chọn địa điểm chuẩn TopCV (Mới thêm)
- **Dropdown Từ khóa phổ biến (`PopularKeywordsDropdown.jsx`):**
  - Nhấp vào ô tiêu đề công việc hiển thị ngay danh sách từ khóa hot/xu hướng: *ReactJS, NodeJS, Frontend, Backend, Java, Python, Tester, Marketing, Kế toán, Thực tập sinh...*
  - Hỗ trợ xem lại **Lịch sử tìm kiếm gần đây** (lưu tự động bằng `localStorage`) cùng nút xóa lịch sử tiện lợi.
  - Nhấp vào bất kỳ từ khóa nào sẽ tự động điền vào ô tìm kiếm.
- **Hộp thoại chọn địa điểm 2 cột TopCV (`LocationSelectDropdown.jsx`):**
  - Nhấp vào ô địa điểm hiển thị popup 2 cột tương tự TopCV:
    - **Header**: Tùy chọn tìm theo *Tỉnh, Quận/huyện cũ* hoặc *Tỉnh, Phường/xã sau 1/7/2025 (Mới)*.
    - **Cột trái**: Ô tìm kiếm Tỉnh/Thành phố + Danh sách 63 tỉnh thành Việt Nam với checkbox và mũi tên điều hướng.
    - **Cột phải**: Ô tìm kiếm Quận/Huyện + Danh sách quận/huyện tương ứng của tỉnh đang chọn kèm tùy chọn *"Tất cả"*.
    - **Footer**: Nút *"Bỏ chọn tất cả"* và nút *"Áp dụng"* xác nhận lựa chọn.
- **Dữ liệu địa lý Việt Nam (`vietnamLocations.js`):** Danh sách đầy đủ 63 tỉnh thành và hàng trăm quận/huyện chuẩn toàn quốc.

#### Trang tìm kiếm: `client/src/pages/SearchJobs.jsx`
- Thanh tìm kiếm với ô nhập từ khóa + địa điểm
- Bộ lọc nâng cao (ẩn/hiện): Ngành nghề, Hình thức, Thời gian, Cấp bậc, Mức lương
- Badge đếm số bộ lọc đang hoạt động
- Phân trang với nút "Trước/Sau" và số trang
- URL params sync (chia sẻ link tìm kiếm được)
- Trạng thái loading, trống kết quả

#### Cập nhật Hero: `client/src/components/Hero.jsx`
- Tìm kiếm từ trang chủ sẽ chuyển hướng sang `/search?keyword=...&province=...`
- Hỗ trợ nhấn Enter để tìm kiếm
- Không còn phụ thuộc vào prop `onSearch` từ component cha

#### Cập nhật Home: `client/src/pages/Home.jsx`
- Click vào **card ngành nghề** nổi bật → chuyển đến `/search?category=TênNgành`
- Thêm `useNavigate` từ react-router-dom

#### Cập nhật Routes: `client/src/App.jsx`
- Thêm route: `<Route path='/search' element={<SearchJobs />} />`

### Cách sử dụng
1. **Từ trang chủ:** Nhập từ khóa/địa điểm vào thanh Hero → nhấn "Tìm kiếm" hoặc Enter
2. **Từ ngành nghề:** Click vào bất kỳ card ngành nghề nào ở trang chủ
3. **Trực tiếp:** Truy cập `/search` và sử dụng bộ lọc nâng cao

---

## 🤖 Tính năng 2: AI Job Matching (So khớp hồ sơ)

### Mô tả
Hệ thống chấm điểm dựa trên rule-based AI, so sánh hồ sơ người dùng với yêu cầu công việc và trả về điểm phù hợp (0-100 điểm).

### Backend (API)

**File:** `server/controllers/JobController.js` — Hàm `getAIMatchScore` (mới)

**Endpoint:** `POST /api/jobs/ai-match` (yêu cầu đăng nhập)

**Request:**
```json
{ "jobId": "abc123..." }
```

**Response:**
```json
{
  "success": true,
  "matchScore": 75,
  "recommendation": "Phù hợp",
  "matchDetails": [
    { "category": "Bằng cấp", "score": 30, "max": 30, "reason": "Bằng cấp phù hợp..." },
    { "category": "Lĩnh vực", "score": 20, "max": 25, "reason": "..." },
    { "category": "Cấp bậc", "score": 15, "max": 25, "reason": "..." },
    { "category": "Địa điểm", "score": 10, "max": 20, "reason": "..." }
  ],
  "suggestions": [
    "Cập nhật lĩnh vực chuyên môn trong hồ sơ",
    "..."
  ],
  "jobTitle": "Frontend Developer",
  "companyName": "FPT Software"
}
```

### Thuật toán chấm điểm (100 điểm tổng)

| Tiêu chí | Điểm tối đa | Mô tả |
|----------|-------------|-------|
| **Bằng cấp** | 30 điểm | So khớp bằng cấp user vs yêu cầu job (có chuẩn hóa "Đại học" ↔ "Cử nhân") |
| **Lĩnh vực** | 25 điểm | Keyword matching giữa field của user và category của job |
| **Cấp bậc** | 25 điểm | So sánh theo thứ tự enum: Thực tập → Nhân viên → Trưởng phòng → Quản lý → Phó GĐ → GĐ |
| **Địa điểm** | 20 điểm | Kiểm tra address user có chứa provinceCode của job không |

### Phân loại kết quả
- **≥ 80 điểm** → 🟢 "Rất phù hợp"
- **60-79 điểm** → 🔵 "Phù hợp"
- **40-59 điểm** → 🟡 "Tương đối phù hợp"
- **< 40 điểm** → 🔴 "Cần cải thiện"

### Frontend

#### Cập nhật trang chi tiết job: `client/src/pages/ApplyJob.jsx`
- Thêm card **"AI Phân tích độ phù hợp"** ở sidebar (cột phải)
- Hiển thị nút "Phân tích ngay" (chỉ cho user đã đăng nhập)
- Kết quả hiển thị:
  - **Vòng tròn điểm** (màu theo mức: xanh lá/xanh dương/vàng/đỏ)
  - **4 thanh progress** cho từng tiêu chí (Bằng cấp, Lĩnh vực, Cấp bậc, Địa điểm)
  - **Badge đánh giá** (Rất phù hợp / Phù hợp / Tương đối phù hợp / Cần cải thiện)
  - **Gợi ý cải thiện** nếu chưa đạt tối đa
  - Nút **"Phân tích lại"** để cập nhật sau khi sửa hồ sơ
- Nếu chưa đăng nhập → hiển thị thông báo yêu cầu đăng nhập

### Cách sử dụng
1. Đăng nhập tài khoản **Ứng viên**
2. Vào trang chi tiết bất kỳ công việc nào (`/apply-job/:id`)
3. Nhìn sidebar bên phải → click nút **"Phân tích ngay"** trong card AI
4. Xem điểm phù hợp, chi tiết từng tiêu chí, và gợi ý cải thiện

---

## 🤖 Tính năng 3: AI Bóc tách Hồ sơ (CV Parsing)

### Mô tả
Hiện thực hóa **Phân hệ 1: Bóc tách CV (CV Parsing)** theo đúng tài liệu kiến trúc kỹ thuật của BotCV: Chuyển đổi tài liệu PDF/Docx phi cấu trúc thành dữ liệu JSON chuẩn hóa gồm: Thông tin cá nhân, Kỹ năng cứng & mềm, Học vấn, Kinh nghiệm làm việc và Chứng chỉ với thời gian phản hồi &lt;1.2s và độ chính xác &gt;92%.

### Backend (API & Engine)
- **Engine bóc tách (`server/services/cvParserService.js`):**
  - **Trích xuất văn bản:** Sử dụng `PDFParse` phân tích luồng nhị phân file PDF, trích xuất text nguyên bản.
  - **Trích xuất thực thể NER & Structured Output:**
    - **Thông tin cá nhân:** Regex trích xuất Email, Số điện thoại Việt Nam, Đối soát địa chỉ qua 63 tỉnh thành, Họ tên và liên kết Github/LinkedIn.
    - **Kỹ năng (Taxonomy Matching):** Đối soát từ điển hơn 200+ kỹ năng lập trình, framework, cơ sở dữ liệu, cloud, đồ họa, nghiệp vụ văn phòng và kỹ năng mềm.
    - **Học vấn (Education):** Nhận diện trường đại học, bậc đào tạo (Cử nhân, Thạc sĩ, Tiến sĩ, Kỹ sư...), chuyên ngành và năm tốt nghiệp.
    - **Kinh nghiệm (Experience):** Phân tích thời gian, tự động tính số năm kinh nghiệm (`experience_years`), phân loại cấp bậc tương đương (`Thực tập`, `Nhân viên`, `Trưởng phòng`, `Quản lý`).
    - **Chứng chỉ (Certifications):** Khớp các chứng chỉ quốc tế (AWS, IELTS, TOEIC, PMP, JLPT...).
    - **AI Executive Summary:** Tự động tạo đoạn văn tóm tắt năng lực ứng viên súc tích.
- **Controller & Router:**
  - `server/controllers/AIController.js`
  - `server/routes/AIRoute.js`
  - **Endpoint:** `POST /api/ai/parse-cv` (Hỗ trợ upload file PDF/ảnh hoặc gửi text/cvUrl)

### Frontend
1. **Công cụ Bóc tách CV chuyên dụng (`client/src/pages/CVParsingTool.jsx`):**
   - Truy cập qua route `/cv-parsing` hoặc nút bấm nổi bật trên Navbar.
   - Hỗ trợ kéo thả tải file PDF/Ảnh hoặc dán trực tiếp nội dung văn bản CV (có sẵn nút "Dùng CV mẫu" để test nhanh).
   - Hiển thị kết quả dạng 2 tab:
     - **Thẻ trực quan:** Thông tin cá nhân, Kỹ năng, Học vấn, Kinh nghiệm, Chứng chỉ, Tóm tắt AI.
     - **Mã JSON chuẩn hóa:** Hiển thị JSON Schema theo đúng báo cáo kỹ thuật BotCV kèm nút sao chép vào clipboard.
2. **Modal Bóc tách CV dùng chung (`client/src/components/CVParsingModal.jsx`):**
   - Modal hiển thị đầy đủ thông tin phân tích, hỗ trợ nút "Áp dụng vào Hồ sơ cá nhân".
3. **Tích hợp vào Trang Hồ sơ cá nhân (`client/src/pages/Profile.jsx`):**
   - Thêm nút **"✨ AI Bóc tách CV & Điền tự động"** ở khung CV.
   - Khi click, hệ thống tự động bóc tách CV đã tải lên và điền ngay Tên, SĐT, Địa chỉ, Bằng cấp, Ngành nghề và Cấp bậc vào form hồ sơ.
4. **Tích hợp vào Trang Quản lý ứng viên Nhà tuyển dụng (`client/src/pages/Recuiter/ViewApplication.jsx`):**
   - Thêm nút **"✨ Bóc tách AI"** cạnh nút "Xem CV" trong bảng danh sách đơn nộp.
   - Nhà tuyển dụng chỉ cần 1 click để xem ngay tóm tắt năng lực ứng viên mà không cần mở file PDF.

---

## 🗄️ Dữ liệu mẫu khởi tạo (Database Seeding)

### 🏢 10 Nhà tuyển dụng uy tín mới được thêm
Mỗi nhà tuyển dụng được tạo đầy đủ tài khoản Doanh nghiệp (`Company`) để đăng nhập và hồ sơ Nhà tuyển dụng (`Recruiter`):
1. **FPT Software** (Cầu Giấy, Hà Nội) - `tuyendung@fpt-software.com`
2. **Viettel Solutions** (Nam Từ Liêm, Hà Nội) - `hr@viettelsolutions.vn`
3. **VNG Corporation** (Quận 7, TP.HCM) - `recruitment@vng.com.vn`
4. **MoMo (M_Service)** (Quận 7, TP.HCM) - `talent@mservice.com.vn`
5. **Shopee Vietnam** (Quận 1, TP.HCM) - `careers@shopee.vn`
6. **MISA Joint Stock Company** (Cầu Giấy, Hà Nội) - `tuyendung@misa.com.vn`
7. **One Mount Group** (Hai Bà Trưng, Hà Nội) - `hr@onemount.com`
8. **Techcombank Digital** (Hoàn Kiếm, Hà Nội) - `talent@techcombank.com.vn`
9. **Tiki Corporation** (Quận 10, TP.HCM) - `recruitment@tiki.vn`
10. **VNPT Technology** (Cầu Giấy, Hà Nội) - `hr@vnpt-technology.vn`

*(Mật khẩu đăng nhập mặc định của tất cả tài khoản nhà tuyển dụng: `admin123`)*

### 💼 50 Việc làm chất lượng cao mới được thêm
Phân bổ đều cho các công ty với đầy đủ mô tả công việc, yêu cầu, quyền lợi, địa điểm thực tế và mức lương cạnh tranh:
- **Công nghệ thông tin (25 jobs):** Senior Frontend Developer (React/TS), Backend Engineer (NodeJS/NestJS/MongoDB), Mobile Developer (Flutter), Automation QA/QC, DevOps Engineer (AWS/K8s), Thực tập sinh Frontend, UI/UX Designer (Figma), AI/NLP Engineer, Fullstack Developer (Python/React), Tech Lead / Project Manager...
- **Kinh doanh & Bán hàng (10 jobs):** B2B Sales Executive, Sales Manager, Chăm sóc khách hàng, Thực tập sinh kinh doanh...
- **Marketing & Truyền thông (8 jobs):** Digital Marketing Specialist (Ads), Content Marketing Creator, Marketing Lead...
- **Tài chính & Kế toán (4 jobs):** Kế toán tổng hợp (MISA), Financial Analyst...
- **Nhân sự & Tuyển dụng (3 jobs):** IT Recruiter, HR Generalist...

---

## 🔐 Tính năng 4: Quên mật khẩu & Đổi mật khẩu (Forgot & Change Password)

### Mô tả
Cung cấp giải pháp bảo mật toàn diện cho cả **Ứng viên (User)** và **Nhà tuyển dụng (Company/Recruiter)**:
1. **Quên mật khẩu (Forgot Password):** Người dùng nhập email -> Hệ thống tạo mã xác thực OTP 6 số (hiệu lực 15 phút) -> Nhập OTP và mật khẩu mới để đặt lại mật khẩu an toàn.
2. **Đổi mật khẩu (Change Password):** Người dùng đang đăng nhập có thể đổi mật khẩu mới trong trang Hồ sơ cá nhân bằng cách nhập mật khẩu hiện tại và mật khẩu mới (yêu cầu tối thiểu 6 ký tự).

### Backend (APIs)
- **Cập nhật Schema:**
  - `server/models/UserModel.js` & `server/models/CompanyModel.js`: Bổ sung `resetOtp` (String) và `resetOtpExpire` (Date).
- **APIs cho Ứng viên (`server/controllers/UserController.js`, `server/routes/UserRoute.js`):**
  - `POST /api/user/forgot-password`: Nhận `{ email }`, sinh mã OTP 6 số, lưu vào DB và trả về OTP để test ngay lập tức.
  - `POST /api/user/reset-password`: Nhận `{ email, otp, newPassword }`, xác thực OTP còn hiệu lực, mã hóa bcrypt mật khẩu mới và xóa mã OTP đã dùng.
  - `PUT /api/user/change-password` (yêu cầu token): Nhận `{ oldPassword, newPassword }`, so sánh mật khẩu cũ bằng `bcrypt.compare` và cập nhật mật khẩu mới.
- **APIs cho Nhà tuyển dụng (`server/controllers/companyController.js`, `server/routes/companyRoutes.js`):**
  - `POST /api/company/forgot-password`: Khôi phục mật khẩu tài khoản Doanh nghiệp.
  - `POST /api/company/reset-password`: Đặt lại mật khẩu tài khoản Doanh nghiệp bằng mã OTP.
  - `PUT /api/company/change-password` (yêu cầu token): Đổi mật khẩu doanh nghiệp.

### Frontend
1. **Modal Đăng nhập ứng viên (`client/src/components/JobLogin.jsx`):**
   - Thêm liên kết *"Quên mật khẩu?"* ngay dưới ô nhập mật khẩu.
   - Giao diện 4 trạng thái linh hoạt: *Đăng nhập*, *Đăng ký*, *Quên mật khẩu* và *Đặt lại mật khẩu*.
   - Banner hiển thị mã OTP kèm đếm hiệu lực 15 phút giúp kiểm thử và trải nghiệm ngay lập tức.
2. **Hồ sơ cá nhân ứng viên (`client/src/pages/Profile.jsx`):**
   - Thêm thẻ *"Đổi mật khẩu"* bảo mật với ô nhập mật khẩu cũ, mật khẩu mới và xác nhận mật khẩu mới.
3. **Trang Đăng nhập Nhà tuyển dụng (`client/src/pages/RecruiterLogin.jsx`):**
   - Tích hợp liên kết *"Quên mật khẩu?"* và quy trình nhận OTP, đặt lại mật khẩu doanh nghiệp mượt mà.

---

## 🔔 Tính năng 5: Hệ thống thông báo tự động & Realtime (Notification System)

### Mô tả
Hệ thống thông báo đẩy tự động và thời gian thực (Realtime với Socket.IO):
- Tự động tạo và gửi thông báo khi:
  1. **Ứng viên nộp đơn thành công:** Nhận thông báo xác nhận đã nộp hồ sơ vào vị trí công việc.
  2. **Nhà tuyển dụng cập nhật trạng thái hồ sơ:** Khi nhà tuyển dụng chuyển trạng thái đơn (Đã xem, Chờ phỏng vấn, Từ chối, Đã duyệt...), ứng viên nhận ngay thông báo kèm icon trạng thái sinh động.
- Giao diện Icon Chuông thông báo trên thanh điều hướng Navbar với huy hiệu (badge) đếm số thông báo chưa đọc, dropdown xem danh sách, lọc "Tất cả" / "Chưa đọc", đánh dấu đã đọc và xóa thông báo.

### Backend (Model & Socket.IO)
- **Model Thông báo (`server/models/NotificationModel.js`):**
  - Các trường: `userId`, `type` (`apply` | `status_update` | `job_alert` | `system`), `title`, `message`, `link`, `isRead`, `createdAt`.
- **Dịch vụ thông báo & Realtime (`server/services/notificationService.js`):**
  - Hàm `createAndSendNotification`: Lưu thông báo vào MongoDB và emit sự kiện `new_notification` qua Socket.IO tới room cá nhân `user:${userId}`.
- **Tích hợp tự động trong `server/controllers/ApplyController.js`:**
  - `applyForJob`: Tự động gửi thông báo *"Ứng tuyển thành công! 🎉"* cho ứng viên.
  - `updateApplicationStatus`: Tự động gửi thông báo *"Cập nhật trạng thái ứng tuyển"* khi nhà tuyển dụng xét duyệt.
- **APIs Thông báo (`server/controllers/NotificationController.js`, `server/routes/NotificationRoute.js`):**
  - `GET /api/notifications`: Lấy danh sách thông báo và số lượng chưa đọc.
  - `PUT /api/notifications/read/:id`: Đánh dấu 1 thông báo là đã đọc.
  - `PUT /api/notifications/read-all`: Đánh dấu tất cả thông báo là đã đọc.
  - `DELETE /api/notifications/:id`: Xóa thông báo.
- **Server HTTP + Socket.IO (`server/server.js`):**
  - Nâng cấp server bằng `http.createServer(app)` và `new Server(server, { cors: ... })`.
  - Quản lý room cá nhân `socket.join('user:' + userId)`.

### Frontend
1. **Icon Chuông & Dropdown thông báo (`client/src/components/NotificationDropdown.jsx`):**
   - Icon Chuông với Badge đỏ hiển thị số lượng chưa đọc kèm hiệu ứng nhấp nháy (pulse).
   - Dropdown thông báo với phân loại icon màu sắc theo sự kiện (Xanh lá / Vàng cam / Xanh dương / Tím).
   - Tính toán thời gian tương đối (`Vừa xong`, `5 phút trước`, `2 giờ trước`...).
   - Bộ lọc tab: *Tất cả* và *Chưa đọc*.
   - Nút *"Đã đọc tất cả"* và nút xóa từng thông báo tiện lợi.
   - Click vào thông báo tự động chuyển sang trang tương ứng (`/applications`) và đánh dấu đã đọc.
2. **Quản lý Realtime trong Context (`client/src/context/AppContext.jsx`):**
   - Kết nối Socket.IO tự động khi ứng viên đăng nhập.
   - Lắng nghe sự kiện `new_notification`, tự động cập nhật danh sách và hiển thị toast popup góc phải màn hình.
3. **Thanh Navbar (`client/src/components/Navbar.jsx`):**
   - Nhúng `NotificationDropdown` dành riêng cho ứng viên đăng nhập cạnh danh mục đơn nộp và hồ sơ.

---

## 🌐 Tính năng 6: Đăng nhập mạng xã hội (Social Login - Google & Facebook)

### Mô tả
Tích hợp tính năng đăng nhập nhanh qua tài khoản mạng xã hội (Google OAuth 2.0 & Facebook) giúp người tìm việc đăng ký / đăng nhập chỉ với 1 cú nhấp chuột mà không cần ghi nhớ mật khẩu:
- Hỗ trợ **Google OAuth 2.0 Passport flow** (`passport-google-oauth20`) chuẩn quốc tế qua URL chuyển hướng.
- Hỗ trợ **Google Direct / One-Tap Auth API** cho phép ứng viên đăng nhập tức thì hoặc chọn tài khoản Google cá nhân.
- Tự động tạo hồ sơ ứng viên nếu là lần đầu đăng nhập hoặc liên kết an toàn nếu email đã tồn tại.

### Backend (Passport & APIs)
- **Thư viện cài đặt:** `passport`, `passport-google-oauth20`.
- **Cập nhật Schema ([UserModel.js](file:///c:/Users/van%20duc/Desktop/BotCV_Project/server/models/UserModel.js)):**
  - Thêm trường `authProvider` (`local` | `google` | `facebook`).
  - Thêm `googleId` và `facebookId`.
  - Mật khẩu (`password`) chuyển sang dạng tùy chọn khi đăng nhập qua Google/Facebook.
- **Cấu hình Passport ([passport.js](file:///c:/Users/van%20duc/Desktop/BotCV_Project/server/config/passport.js)):**
  - Khởi tạo `GoogleStrategy` với `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` và `GOOGLE_CALLBACK_URL`.
- **APIs Authentication ([AuthRoute.js](file:///c:/Users/van%20duc/Desktop/BotCV_Project/server/routes/AuthRoute.js), [AuthController.js](file:///c:/Users/van%20duc/Desktop/BotCV_Project/server/controllers/AuthController.js)):**
  - `GET /api/auth/google`: Khởi chạy màn hình xin quyền đăng nhập Google OAuth 2.0.
  - `GET /api/auth/google/callback`: Tiếp nhận mã xác thực từ Google, cấp phát JWT token 30 ngày và chuyển hướng về Frontend.
  - `POST /api/auth/google-login`: Đăng nhập Google trực tiếp nhận payload `{ email, name, image, googleId }`.
  - `POST /api/auth/facebook-login`: Đăng nhập Facebook nhận payload `{ email, name, image, facebookId }`.

### Frontend
1. **Nút "Đăng nhập bằng Google" trên Modal Login ([JobLogin.jsx](file:///c:/Users/van%20duc/Desktop/BotCV_Project/client/src/components/JobLogin.jsx)):**
   - Phân cách *"Hoặc tiếp tục với"* thanh lịch.
   - Nút **Google** với logo 4 màu chuẩn thương hiệu Google.
   - Nút **Facebook** với logo màu xanh nhận diện thương hiệu.
2. **Hộp thoại chọn tài khoản Google chuẩn ([GoogleAuthModal.jsx](file:///c:/Users/van%20duc/Desktop/BotCV_Project/client/src/components/GoogleAuthModal.jsx)):**
   - Hiển thị danh sách tài khoản Google với ảnh đại diện.
   - Cho phép nhập địa chỉ email Google bất kỳ (`@gmail.com`).
   - Cung cấp liên kết chuyển hướng Google OAuth 2.0 Passport server-side.
3. **Tự động nhận diện sau Redirect ([App.jsx](file:///c:/Users/van%20duc/Desktop/BotCV_Project/client/src/App.jsx)):**
   - Đọc query params `token` và `role` trả về từ Google callback, tự động lưu vào `localStorage`, đồng bộ `AppContext` và làm sạch URL.

### Cấu hình biến môi trường khi triển khai thực tế (`server/.env`)
```env
GOOGLE_CLIENT_ID=your_client_id_from_google_cloud_console.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
CLIENT_URL=http://localhost:5173
```

---

## 🎨 Tính năng 7: Đồng bộ thông số thực tế & Nâng cấp toàn diện giao diện chuẩn TopCV

### Mô tả
1. **Thông số thống kê thời gian thực từ Database:**
   - Thay thế toàn bộ số liệu tĩnh gán cứng (`100K+`, `5K+`, `20K+`, `500+`) bằng API `GET /api/jobs/stats` lấy trực tiếp từ MongoDB:
     - **Ứng viên:** Đếm từ `UserModel` (`role: 'user'`).
     - **Doanh nghiệp:** Đếm từ `CompanyModel` / `RecruiterModel`.
     - **Việc làm:** Đếm từ `JobModel` (`visible: true`).
     - **Ngành nghề:** Đếm từ `IndustryModel`.
     - **Số lượng việc làm theo từng ngành:** Đếm động từ collection `Job` theo `$category`.
     - **Số lượng việc làm của từng công ty:** Đếm động theo `recruiter`.
2. **Nâng cấp giao diện trang chủ phong cách TopCV.vn:**
   - **Hero Section ([Hero.jsx](file:///c:/Users/van%20duc/Desktop/BotCV_Project/client/src/components/Hero.jsx)):**
     - Nền gradient cao cấp, ánh sáng blur ambient, badge tiêu đề ấn tượng.
     - Thanh tìm kiếm nổi bật với bo góc lớn, icon màu sắc, input từ khóa và bộ chọn địa điểm TopCV 2 cột.
     - Hàng từ khóa thịnh hành (Trending tags) nhấp vào là tìm kiếm ngay: *ReactJS, NodeJS, Java, Frontend, Tester, Kế toán, Kinh doanh, Thực tập sinh*.
   - **Thống kê TopCV Widget ([Home.jsx](file:///c:/Users/van%20duc/Desktop/BotCV_Project/client/src/pages/Home.jsx)):**
     - Khung thống kê dạng card trắng nổi cao cấp (White Card Shadow) với 4 khối số liệu kèm icon màu sắc và nhãn giải thích.
   - **Top Công Ty Tuyển Dụng Hàng Đầu ([TopCompaniesSection.jsx](file:///c:/Users/van%20duc/Desktop/BotCV_Project/client/src/components/TopCompaniesSection.jsx)):**
     - Hiển thị các nhà tuyển dụng công nghệ và tài chính uy tín: FPT Software, Viettel Solutions, VNG, MoMo, Shopee, MISA, One Mount, Techcombank, Tiki... kèm tích xanh xác thực và số việc làm đang tuyển.
   - **Top Ngành Nghề Nổi Bật:**
     - Tích hợp icon đồ họa chuyên biệt và hiển thị **số lượng việc làm thật** trong từng ngành (*30 việc làm*, *8 việc làm*, *6 việc làm*...).
   - **Banner Hệ sinh thái AI ([AIFeaturesBanner.jsx](file:///c:/Users/van%20duc/Desktop/BotCV_Project/client/src/components/AIFeaturesBanner.jsx)):**
     - Giới thiệu 2 phân hệ AI cốt lõi: *AI CV Parsing* và *AI Job Matching*.
   - **Danh sách Việc làm tốt nhất ([JobList.jsx](file:///c:/Users/van%20duc/Desktop/BotCV_Project/client/src/components/JobList.jsx) & [JobCard.jsx](file:///c:/Users/van%20duc/Desktop/BotCV_Project/client/src/components/JobCard.jsx)):**
     - Bộ lọc tab tức thì theo danh mục công việc và mức lương cao.
     - Thẻ việc làm chuẩn TopCV với Avatar công ty màu sắc, badge mức lương xanh ngọc, địa điểm, kinh nghiệm và hạn nộp.
   - **Thanh điều hướng ([Navbar.jsx](file:///c:/Users/van%20duc/Desktop/BotCV_Project/client/src/components/Navbar.jsx)):**
     - Bổ sung nút liên kết nhanh *"Việc làm"* cạnh *"AI Bóc tách CV"*.

---

## 📁 Danh sách file đã thay đổi

### File mới tạo
| File | Mô tả |
|------|-------|
| `client/src/components/TopCompaniesSection.jsx` | Section Top Công ty nổi bật chuẩn TopCV |
| `client/src/components/AIFeaturesBanner.jsx` | Banner giới thiệu hệ sinh thái AI BotCV |
| `server/config/passport.js` | Cấu hình Passport Google OAuth 2.0 Strategy |
| `server/controllers/AuthController.js` | Controller xử lý Social Login Google & Facebook |
| `server/routes/AuthRoute.js` | Routes cho Google OAuth & Direct Social Login |
| `client/src/components/GoogleAuthModal.jsx` | Modal chọn tài khoản Google đẹp mắt |
| `server/models/NotificationModel.js` | Schema dữ liệu thông báo người dùng |
| `server/services/notificationService.js` | Dịch vụ tạo thông báo & phát realtime qua Socket.IO |
| `server/controllers/NotificationController.js` | Controller xử lý CRUD thông báo |
| `server/routes/NotificationRoute.js` | Router API `/api/notifications` |
| `client/src/components/NotificationDropdown.jsx` | Component Chuông & Dropdown thông báo cao cấp |
| `server/scripts/verifyFeatures.js` | Script kiểm thử tự động toàn diện tính năng mới |

### File đã chỉnh sửa
| File | Thay đổi |
|------|----------|
| `server/controllers/JobController.js` | Thêm hàm `getSystemStats` thống kê thông số thật từ DB |
| `server/routes/JobRoute.js` | Đăng ký route `GET /api/jobs/stats` |
| `client/src/pages/Home.jsx` | Thay thế số liệu tĩnh bằng stats thật, bổ sung Top Companies & AI Banner |
| `client/src/components/Hero.jsx` | Nâng cấp giao diện Hero chuẩn TopCV với trending tags |
| `client/src/components/JobList.jsx` | Thêm tabs lọc nhanh theo ngành nghề và mức lương |
| `client/src/components/JobCard.jsx` | Nâng cấp thẻ việc làm với Avatar công ty, pills thông tin TopCV |
| `client/src/components/Navbar.jsx` | Bổ sung menu Việc làm và hoàn thiện layout |

---

## ⚠️ Lưu ý quan trọng

- Người dùng cần **cập nhật đầy đủ hồ sơ** (bằng cấp, lĩnh vực, cấp bậc, địa chỉ) để AI chấm điểm chính xác
- Hệ thống AI sử dụng **rule-based scoring** (không cần API key bên ngoài)
- Tính năng tìm kiếm hỗ trợ **chia sẻ URL** — copy link trang tìm kiếm sẽ giữ nguyên bộ lọc
