# 🚀 GỢI Ý CÁC CHỨC NĂNG CẦN LÀM THÊM CHO DỰ ÁN BotCV

> Tài liệu này liệt kê các chức năng **chưa có** trong dự án hiện tại, được phân nhóm theo mức độ ưu tiên và đối tượng người dùng.  
> Mỗi chức năng đều kèm mô tả lý do cần thiết, gợi ý cách triển khai, và ước lượng độ khó.

---

## MỤC LỤC

| Nhóm | Mô tả |
|------|-------|
| [🔴 Ưu tiên cao — Cần làm ngay](#-ưu-tiên-cao--cần-làm-ngay) | Chức năng thiếu khiến sản phẩm chưa hoàn chỉnh |
| [🟡 Ưu tiên trung bình — Nên có](#-ưu-tiên-trung-bình--nên-có) | Nâng cao trải nghiệm người dùng đáng kể |
| [🟢 Ưu tiên thấp — Có thì tốt](#-ưu-tiên-thấp--có-thì-tốt) | Tính năng nâng cao, tạo điểm nhấn |
| [💡 Ý tưởng mở rộng nâng cao](#-ý-tưởng-mở-rộng-nâng-cao) | Tính năng WOW cho phiên bản tương lai |

---

## 🔴 Ưu tiên cao — Cần làm ngay

Đây là những chức năng **thiếu sót rõ ràng** mà một sàn tuyển dụng bắt buộc phải có.

---

### 1. 🔍 Tìm kiếm & Lọc việc làm (Search & Filter)

**Hiện trạng:** Trang chủ chỉ hiển thị toàn bộ job mà không có ô tìm kiếm hay bộ lọc. Component `Hero.jsx` có thanh search nhưng chưa hoạt động thực tế. `JobList.jsx` lấy toàn bộ `/api/jobs/all` mà không có param lọc.

**Cần làm:**

| Bộ lọc | Chi tiết |
|--------|----------|
| Từ khóa | Tìm trong `title`, `description` |
| Ngành nghề (`category`) | Dropdown hoặc chip chọn theo danh mục Industry từ Admin |
| Địa điểm (`provinceCode`) | Dropdown tỉnh/thành phố |
| Mức lương | Range slider hoặc 2 ô min/max |
| Hình thức (`type`) | On-site / Remote / Hybrid |
| Thời gian (`time`) | Toàn thời gian / Bán thời gian / Thực tập |
| Cấp bậc (`level`) | Thực tập → Giám đốc |

**Gợi ý Backend:**
```js
// GET /api/jobs/all?keyword=react&category=IT&province=HCM&type=Remote&page=1&limit=10
export const getJobs = async (req, res) => {
    const { keyword, category, province, type, time, level, minSalary, maxSalary, page = 1, limit = 10 } = req.query;
    
    const filter = { visible: true };
    if (keyword) filter.title = { $regex: keyword, $options: 'i' };
    if (category) filter.category = category;
    if (province) filter.provinceCode = province;
    if (type) filter.type = type;
    if (time) filter.time = time;
    if (level) filter.level = level;
    if (minSalary) filter['salary.min'] = { $gte: Number(minSalary) };
    if (maxSalary) filter['salary.max'] = { $lte: Number(maxSalary) };
    
    const jobs = await Job.find(filter)
        .populate("recruiter", "companyName logo")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit));
    
    const total = await Job.countDocuments(filter);
    
    res.json({ success: true, jobs, total, page, totalPages: Math.ceil(total / limit) });
};
```

**Độ khó:** ⭐⭐ Trung bình

---

### 2. 📄 Phân trang (Pagination)

**Hiện trạng:** Tất cả danh sách (Jobs, Applications, Accounts của Admin) đều load hết 1 lần không phân trang. Khi có hàng ngàn tin sẽ rất chậm.

**Cần làm:**
- Backend: Thêm query params `page` và `limit` cho tất cả API trả về danh sách
- Frontend: Component `Pagination` dùng chung (Trang trước / Trang sau / Nhảy trang)
- Áp dụng cho: `JobList`, `Applications`, `SavedJobs`, `ManageJobs`, `ViewApplication`, `AdminListAccount`, `AdminListApply`

**Độ khó:** ⭐⭐ Trung bình

---

### 3. 📧 Gửi email thông báo (Email Notification)

**Hiện trạng:** Thư viện `nodemailer` đã được cài đặt trong `package.json` nhưng **chưa được sử dụng** ở bất kỳ đâu trong code.

**Cần làm:**

| Sự kiện | Người nhận | Nội dung email |
|---------|-----------|----------------|
| Ứng viên nộp đơn | Nhà tuyển dụng | "Có ứng viên mới nộp hồ sơ cho vị trí [title]" |
| Đơn được duyệt/từ chối | Ứng viên | "Hồ sơ của bạn tại [company] đã được [duyệt/từ chối]" |
| Tài khoản bị xóa bởi Admin | User/Company | "Tài khoản của bạn đã bị vô hiệu hóa" |
| Quên mật khẩu | User/Company | "Liên kết đặt lại mật khẩu của bạn" |

**Gợi ý:**
```js
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS  // App Password của Gmail
    }
});

export const sendEmail = async (to, subject, html) => {
    await transporter.sendMail({ from: `"BotCV" <${process.env.EMAIL_USER}>`, to, subject, html });
};
```

**Độ khó:** ⭐⭐ Trung bình

---

### 4. 🔑 Quên mật khẩu / Đặt lại mật khẩu (Forgot Password)

**Hiện trạng:** Không có cơ chế recovery password. Nếu user quên mật khẩu thì mất tài khoản.

**Cần làm:**
1. Trang "Quên mật khẩu" → Nhập email → Gửi email chứa link reset (token có thời hạn 15 phút)
2. API `POST /api/user/forgot-password` → Tạo reset token + gửi email
3. Trang "Đặt lại mật khẩu" → Nhập mật khẩu mới
4. API `POST /api/user/reset-password/:token` → Xác minh token + cập nhật password

**Thêm vào UserModel:**
```js
resetPasswordToken: { type: String, default: null },
resetPasswordExpires: { type: Date, default: null }
```

**Độ khó:** ⭐⭐⭐ Khó

---

### 5. ✏️ Chỉnh sửa tin tuyển dụng (Edit Job)

**Hiện trạng:** Nhà tuyển dụng chỉ có thể Ẩn/Hiện hoặc Xóa tin. **Không có chức năng sửa** nội dung tin đã đăng (tiêu đề, mô tả, lương, hạn nộp...).

**Cần làm:**
- Backend: `PUT /api/company/update-job/:id` (protectCompany)
- Frontend: Nút "Sửa" trong `ManageJobs.jsx` → Mở form `AddJob` với dữ liệu cũ được fill sẵn (re-use form)

**Độ khó:** ⭐⭐ Trung bình

---

### 6. 🔐 Đổi mật khẩu (Change Password)

**Hiện trạng:** Không có chức năng đổi mật khẩu cho cả User và Recruiter khi đã đăng nhập.

**Cần làm:**
- API: `PUT /api/user/change-password` → Nhập mật khẩu cũ + mật khẩu mới
- Frontend: Thêm mục "Đổi mật khẩu" trong trang Profile

**Độ khó:** ⭐ Dễ

---

### 7. 📊 Thống kê thực tế trên trang chủ (Dynamic Stats)

**Hiện trạng:** Phần thống kê trên Home.jsx hiển thị **số cứng giả** (100K+ Ứng viên, 5K+ Công ty...) thay vì dữ liệu thật từ database.

**Cần làm:**
- API: `GET /api/stats/public` → Trả về số lượng thật (users, companies, jobs, applications)
- Frontend: Thay thế các số cứng bằng dữ liệu API

**Độ khó:** ⭐ Dễ

---

## 🟡 Ưu tiên trung bình — Nên có

Các chức năng này tạo trải nghiệm chuyên nghiệp hơn rõ rệt cho người dùng.

---

### 8. 🏢 Trang chi tiết công ty (Company Profile Page)

**Hiện trạng:** Ứng viên xem tin tuyển dụng nhưng **không có trang riêng** để xem thông tin chi tiết công ty (mô tả, quy mô, danh sách tất cả tin tuyển dụng của công ty đó).

**Cần làm:**
- Route: `/company/:id` (Public)
- API: `GET /api/company/:id/public` → Trả về thông tin công ty + danh sách jobs đang tuyển
- Hiển thị: Logo, Banner, Tên công ty, Mô tả, Website, Địa chỉ, Quy mô, Danh sách việc làm

**Độ khó:** ⭐⭐ Trung bình

---

### 9. 💬 Thư/Tin nhắn giữa Ứng viên & Nhà tuyển dụng (In-App Messaging)

**Hiện trạng:** `socket.io` đã được cài trong `package.json` nhưng **chưa được sử dụng**. Hiện không có kênh giao tiếp trực tiếp giữa ứng viên và nhà tuyển dụng.

**Cần làm:**
- Backend: Tạo `MessageModel.js` (senderId, receiverId, content, read, timestamps)
- Tích hợp Socket.IO cho tin nhắn realtime
- Frontend: Component Chat/Inbox với danh sách cuộc hội thoại

**Độ khó:** ⭐⭐⭐⭐ Rất khó

---

### 10. 🔔 Hệ thống thông báo (Notification System)

**Hiện trạng:** Không có cơ chế thông báo. Ứng viên phải tự vào trang "Lịch sử ứng tuyển" để kiểm tra trạng thái.

**Cần làm:**
- Backend: Tạo `NotificationModel.js` (userId, type, message, isRead, link)
- Tạo thông báo tự động khi: Nộp đơn thành công, Đơn được duyệt/từ chối, Có tin mới từ công ty đã theo dõi
- Frontend: Icon chuông trên Navbar + Dropdown danh sách thông báo + Badge số chưa đọc
- Tùy chọn: Dùng Socket.IO để push realtime

**Độ khó:** ⭐⭐⭐ Khó

---

### 11. 🏷️ Lọc việc làm theo Ngành nghề từ trang chủ

**Hiện trạng:** Phần "Top Ngành Nghề Nổi Bật" trên trang chủ hiển thị danh mục nhưng **click vào không làm gì**. Không có chức năng lọc jobs theo category.

**Cần làm:**
- Click vào 1 ngành → Điều hướng đến `/jobs?category=Lập+trình+%26+IT`
- Trang `/jobs` hiển thị danh sách đã lọc sẵn theo ngành nghề đã chọn

**Độ khó:** ⭐ Dễ

---

### 12. 📱 Responsive & Mobile-Friendly cải thiện

**Hiện trạng:** Có dùng Tailwind responsive nhưng một số trang phức tạp (Dashboard Recruiter, Admin) chưa tối ưu mobile. Navbar thiếu hamburger menu trên mobile.

**Cần làm:**
- Thêm hamburger menu (mobile navigation) cho Navbar
- Sidebar Dashboard thu gọn thành drawer trên mobile
- Kiểm tra và sửa layout các bảng dữ liệu (table) trên màn hình nhỏ

**Độ khó:** ⭐⭐ Trung bình

---

### 13. 🛡️ Xác thực doanh nghiệp bởi Admin (Company Verification)

**Hiện trạng:** `CompanyModel` có trường `verified: Boolean` nhưng **chưa được sử dụng** ở bất kỳ đâu — không có giao diện cho Admin duyệt, và không có logic kiểm tra khi công ty đăng tin.

**Cần làm:**
- Admin Dashboard: Danh sách công ty chờ duyệt + nút "Xác minh" / "Từ chối"
- Backend: `PUT /api/admin/verify-company/:id`
- Logic: Công ty chưa verified → Không được đăng tin (hiển thị thông báo "Tài khoản đang chờ xác minh")
- Frontend: Hiển thị badge "✓ Đã xác minh" bên cạnh tên công ty trên tin tuyển dụng

**Độ khó:** ⭐⭐ Trung bình

---

### 14. 📋 Chỉnh sửa ngành nghề (Edit Industry)

**Hiện trạng:** Admin chỉ có thể Thêm hoặc Xóa ngành nghề. **Không có chức năng sửa** tên hoặc mô tả.

**Cần làm:**
- API: `PUT /api/admin/update-industry/:id`
- Frontend: Nút "Sửa" mở modal/form inline chỉnh sửa

**Độ khó:** ⭐ Dễ

---

### 15. 📤 Upload CV trực tiếp khi ứng tuyển

**Hiện trạng:** Khi ứng tuyển, hệ thống tự lấy CV từ profile (`userData.cvUrl`) hoặc gán `"default_cv_path.pdf"`. Ứng viên **không thể chọn hoặc upload CV khác** cho từng job cụ thể.

**Cần làm:**
- Modal xác nhận ứng tuyển thêm option: "Dùng CV trong hồ sơ" hoặc "Tải lên CV mới"
- Nếu chọn upload mới → gọi multer upload → lưu URL vào đơn ứng tuyển

**Độ khó:** ⭐⭐ Trung bình

---

## 🟢 Ưu tiên thấp — Có thì tốt

Các chức năng "điểm cộng" tạo sự chuyên nghiệp.

---

### 16. 🌙 Dark Mode

**Cần làm:** Toggle dark/light theme, lưu preference vào localStorage, cấu hình Tailwind dark variant.

**Độ khó:** ⭐⭐ Trung bình

---

### 17. 🌐 Đa ngôn ngữ (i18n — Tiếng Việt / Tiếng Anh)

**Cần làm:** Sử dụng thư viện `react-i18next`, tạo file translation cho vi/en.

**Độ khó:** ⭐⭐⭐ Khó (nhiều text cần dịch)

---

### 18. ⭐ Đánh giá & Nhận xét công ty (Company Reviews)

**Cần làm:**
- `ReviewModel.js` (userId, companyId, rating 1-5, comment, timestamps)
- Hiển thị trên trang chi tiết công ty (xem mục 8)
- Chỉ cho phép user đã từng ứng tuyển được đánh giá

**Độ khó:** ⭐⭐ Trung bình

---

### 19. 📊 Biểu đồ thống kê cho Admin Dashboard

**Hiện trạng:** Dashboard Admin chỉ hiển thị 4 con số. Không có biểu đồ trực quan.

**Cần làm:**
- Cài `recharts` hoặc `chart.js`
- Biểu đồ đường: Số lượt đăng ký theo tháng
- Biểu đồ tròn: Phân bố ngành nghề
- Biểu đồ cột: Top 10 công ty có nhiều tin tuyển dụng nhất

**Độ khó:** ⭐⭐ Trung bình

---

### 20. 📰 Quản lý Blog / Bài viết tuyển dụng

**Cần làm:**
- CRUD bài viết (Admin hoặc Recruiter)
- Trang `/blog` hiển thị danh sách bài viết
- Nội dung: Mẹo viết CV, phỏng vấn, xu hướng thị trường lao động

**Độ khó:** ⭐⭐⭐ Khó

---

### 21. 🕐 Tự động đóng tin hết hạn (Auto-close Expired Jobs)

**Hiện trạng:** Thư viện `node-cron` đã cài nhưng **chưa sử dụng**. Tin tuyển dụng có trường `deadline` nhưng không tự động ẩn khi hết hạn.

**Cần làm:**
```js
import cron from 'node-cron';

// Chạy mỗi ngày lúc 0:00
cron.schedule('0 0 * * *', async () => {
    const result = await Job.updateMany(
        { deadline: { $lt: new Date() }, visible: true },
        { visible: false }
    );
    console.log(`⏰ Đã tự động đóng ${result.modifiedCount} tin hết hạn`);
});
```

**Độ khó:** ⭐ Dễ

---

### 22. 📱 Social Login (Đăng nhập bằng Google / Facebook)

**Cần làm:**
- Tích hợp Google OAuth 2.0 (thư viện `passport-google-oauth20` hoặc Firebase Auth)
- Nút "Đăng nhập bằng Google" trên modal login
- Tự động tạo tài khoản nếu email chưa tồn tại

**Độ khó:** ⭐⭐⭐ Khó

---

### 23. 🗺️ Tích hợp bản đồ hiển thị địa điểm công ty

**Cần làm:**
- Nhúng Google Maps / Leaflet vào trang chi tiết job và trang chi tiết công ty
- Hiển thị vị trí công ty trên bản đồ dựa trên trường `address`

**Độ khó:** ⭐⭐ Trung bình

---

## 💡 Ý tưởng mở rộng nâng cao

Các tính năng "WOW" cho phiên bản tương lai, tạo lợi thế cạnh tranh.

---

### 24. 🤖 Gợi ý việc làm bằng AI (Job Recommendation)

**Mô tả:** Trang chủ hiện quảng cáo "Đề xuất AI" nhưng chưa triển khai. Dùng Gemini API hoặc OpenAI API để:
- Phân tích hồ sơ ứng viên (skills, kinh nghiệm, ngành) → Gợi ý Top 10 việc phù hợp nhất
- Hiển thị mục "Việc làm đề xuất cho bạn" trên trang chủ khi đã đăng nhập

**Độ khó:** ⭐⭐⭐⭐ Rất khó

---

### 25. 📝 AI Hỗ trợ viết CV / Cover Letter

**Mô tả:** Tích hợp AI giúp ứng viên:
- Tạo CV tự động từ thông tin profile
- Viết thư xin việc (cover letter) phù hợp với từng vị trí tuyển dụng
- Đánh giá và chấm điểm CV hiện tại

**Độ khó:** ⭐⭐⭐⭐ Rất khó

---

### 26. 🎥 Phỏng vấn Video trực tuyến

**Mô tả:** Tích hợp WebRTC hoặc Jitsi Meet để:
- Nhà tuyển dụng lên lịch phỏng vấn video
- Ứng viên tham gia phỏng vấn trực tiếp trên nền tảng

**Độ khó:** ⭐⭐⭐⭐⭐ Cực khó

---

### 27. 📊 AI Chấm điểm & Xếp hạng ứng viên

**Mô tả:** Giúp nhà tuyển dụng:
- Tự động so khớp (matching) CV ứng viên với yêu cầu tuyển dụng
- Chấm điểm mức độ phù hợp (0-100%)
- Xếp hạng ứng viên theo thứ tự ưu tiên

**Độ khó:** ⭐⭐⭐⭐⭐ Cực khó

---

## BẢNG TỔNG HỢP & LỘ TRÌNH ĐỀ XUẤT

### Sprint 1 — Hoàn thiện cốt lõi (1-2 tuần)

| # | Chức năng | Độ khó | Lý do ưu tiên |
|---|-----------|--------|----------------|
| 1 | Tìm kiếm & Lọc việc làm | ⭐⭐ | Tính năng bắt buộc của mọi sàn tuyển dụng |
| 2 | Phân trang | ⭐⭐ | Hiệu năng khi dữ liệu nhiều |
| 5 | Chỉnh sửa tin tuyển dụng | ⭐⭐ | Nhà tuyển dụng chắc chắn cần |
| 6 | Đổi mật khẩu | ⭐ | Rất dễ làm, cần thiết |
| 7 | Thống kê thực tế trang chủ | ⭐ | Rất dễ, thay số cứng bằng API |
| 11 | Lọc theo ngành trên trang chủ | ⭐ | Click ngành → hiện kết quả |
| 14 | Sửa ngành nghề (Admin) | ⭐ | Rất dễ, thiếu rõ ràng |
| 21 | Tự động đóng tin hết hạn | ⭐ | node-cron đã cài sẵn |

### Sprint 2 — Nâng cao trải nghiệm (2-3 tuần)

| # | Chức năng | Độ khó |
|---|-----------|--------|
| 3 | Gửi email thông báo | ⭐⭐ |
| 4 | Quên mật khẩu | ⭐⭐⭐ |
| 8 | Trang chi tiết công ty | ⭐⭐ |
| 13 | Xác thực doanh nghiệp | ⭐⭐ |
| 15 | Upload CV khi ứng tuyển | ⭐⭐ |
| 12 | Responsive mobile | ⭐⭐ |

### Sprint 3 — Tạo điểm nhấn (3-4 tuần)

| # | Chức năng | Độ khó |
|---|-----------|--------|
| 10 | Hệ thống thông báo | ⭐⭐⭐ |
| 19 | Biểu đồ Admin Dashboard | ⭐⭐ |
| 22 | Đăng nhập Google | ⭐⭐⭐ |
| 18 | Đánh giá công ty | ⭐⭐ |
| 16 | Dark Mode | ⭐⭐ |

### Tương lai — Phiên bản 2.0

| # | Chức năng | Độ khó |
|---|-----------|--------|
| 9 | In-App Messaging | ⭐⭐⭐⭐ |
| 24 | Gợi ý việc bằng AI | ⭐⭐⭐⭐ |
| 25 | AI viết CV | ⭐⭐⭐⭐ |
| 26 | Phỏng vấn Video | ⭐⭐⭐⭐⭐ |
| 27 | AI chấm điểm ứng viên | ⭐⭐⭐⭐⭐ |

---

## LƯU Ý VỀ THƯ VIỆN ĐÃ CÀI MÀ CHƯA DÙNG

Dự án hiện tại đã cài nhưng **chưa sử dụng** các thư viện sau. Nên tận dụng hoặc gỡ bỏ:

| Thư viện | Trạng thái | Nên dùng cho |
|----------|-----------|-------------|
| `nodemailer` | ❌ Chưa dùng | Gửi email thông báo (#3), Quên mật khẩu (#4) |
| `socket.io` | ❌ Chưa dùng | Tin nhắn realtime (#9), Thông báo đẩy (#10) |
| `node-cron` | ❌ Chưa dùng | Tự động đóng tin hết hạn (#21) |
| `@sentry/node` | ❌ Chưa dùng | Theo dõi lỗi production (nên giữ, cấu hình thêm) |
| `CompanyModel.verified` | ❌ Chưa dùng | Xác thực doanh nghiệp (#13) |
