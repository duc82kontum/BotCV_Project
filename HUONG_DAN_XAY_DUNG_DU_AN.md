# 📘 HƯỚNG DẪN CHI TIẾT TỪNG BƯỚC XÂY DỰNG DỰ ÁN BotCV (Job Portal)

> **Tác giả**: Duc Hoang
> **Công nghệ**: MERN Stack (MongoDB – Express – React – Node.js)
> **Phân quyền**: 3 vai trò — User (Ứng viên) · Recruiter (Nhà tuyển dụng) · Admin (Quản trị viên)

---

## MỤC LỤC

| #  | Giai đoạn                                                                                          | Mô tả                                           |
| -- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| 0  | [Yêu cầu tiên quyết](#giai-đoạn-0--yêu-cầu-tiên-quyết)                                      | Phần mềm cần cài đặt trước khi bắt đầu |
| 1  | [Phân tích &amp; Thiết kế hệ thống](#giai-đoạn-1--phân-tích--thiết-kế-hệ-thống)         | ERD, sơ đồ quan hệ, danh sách API            |
| 2  | [Khởi tạo dự án &amp; Cấu hình](#giai-đoạn-2--khởi-tạo-dự-án--cấu-hình-môi-trường)   | Tạo thư mục, cài npm, biến môi trường     |
| 3  | [Backend — Cơ sở dữ liệu &amp; Models](#giai-đoạn-3--backend--kết-nối-database--models)      | Kết nối MongoDB, viết 6 Schema                 |
| 4  | [Backend — Middleware xác thực](#giai-đoạn-4--backend--middleware-xác-thực--upload-file)       | JWT Auth, phân quyền Role, Multer upload        |
| 5  | [Backend — Controllers &amp; Routes](#giai-đoạn-5--backend--controllers--routes)                   | Logic nghiệp vụ và đăng ký endpoint         |
| 6  | [Backend — File khởi động server.js](#giai-đoạn-6--backend--file-khởi-động-serverjs)         | CORS, static files, gắn routes, listen           |
| 7  | [Frontend — Nền tảng &amp; Cấu hình](#giai-đoạn-7--frontend--nền-tảng--cấu-hình)           | Vite, Tailwind CSS, cấu trúc thư mục          |
| 8  | [Frontend — Context &amp; Routing](#giai-đoạn-8--frontend--context-toàn-cục--routing)            | AppContext, ProtectedRoute, React Router          |
| 9  | [Frontend — Components dùng chung](#giai-đoạn-9--frontend--components-dùng-chung)                | Navbar, Footer, JobCard, Hero, Modal Login        |
| 10 | [Frontend — Luồng Ứng viên (User)](#giai-đoạn-10--frontend--luồng-ứng-viên-user)             | Trang chủ, Chi tiết job, Nộp CV, Lịch sử     |
| 11 | [Frontend — Luồng Nhà tuyển dụng](#giai-đoạn-11--frontend--luồng-nhà-tuyển-dụng-recruiter) | Dashboard, Đăng tin, Quản lý, Duyệt hồ sơ  |
| 12 | [Frontend — Luồng Quản trị viên](#giai-đoạn-12--frontend--luồng-quản-trị-viên-admin)       | Thống kê, Quản lý tài khoản, Ngành nghề   |
| 13 | [Kiểm thử &amp; Bảo mật](#giai-đoạn-13--kiểm-thử--bảo-mật)                                  | Checklist test và xử lý bảo mật              |
| 14 | [Triển khai (Deployment)](#giai-đoạn-14--triển-khai-deployment)                                   | Deploy Backend, Frontend, Database lên cloud     |

---

## GIAI ĐOẠN 0 — Yêu cầu tiên quyết

Trước khi bắt đầu, hãy đảm bảo máy tính đã cài đặt:

| Phần mềm                     | Phiên bản tối thiểu | Mục đích                        |
| ------------------------------ | ----------------------- | ---------------------------------- |
| **Node.js**              | v18+                    | Chạy JavaScript phía server      |
| **npm**                  | v9+ (đi kèm Node.js)  | Quản lý thư viện               |
| **MongoDB Atlas**        | Cloud (free tier)       | Cơ sở dữ liệu NoSQL            |
| **VS Code**              | Mới nhất              | Trình soạn thảo code            |
| **Git**                  | Mới nhất              | Quản lý phiên bản              |
| **Postman** (tùy chọn) | Mới nhất              | Test API trước khi làm Frontend |

---

## GIAI ĐOẠN 1 — Phân tích & Thiết kế hệ thống

> ⚠️ **Đây là bước quan trọng nhất — KHÔNG được bỏ qua.**
> Thiết kế tốt giúp bạn code thuận lợi. Thiết kế tệ sẽ phải đập đi làm lại nhiều lần.

### 1.1 — Xác định 3 vai trò người dùng (Actors)

```
┌──────────────┐    ┌──────────────────┐    ┌────────────────┐
│   👤 User    │    │  🏢 Recruiter    │    │   🛡️ Admin    │
│  (Ứng viên)  │    │ (Nhà tuyển dụng) │    │ (Quản trị viên)│
├──────────────┤    ├──────────────────┤    ├────────────────┤
│ Tìm việc     │    │ Đăng tin         │    │ Thống kê       │
│ Xem chi tiết │    │ Quản lý tin      │    │ Quản lý TK     │
│ Nộp CV       │    │ Duyệt hồ sơ     │    │ Quản lý ngành  │
│ Lưu việc     │    │ Cập nhật cty     │    │ Xem tất cả đơn │
│ Quản lý HS   │    │ Xem ứng viên    │    │ Xóa tài khoản  │
└──────────────┘    └──────────────────┘    └────────────────┘
```

### 1.2 — Thiết kế 6 Collections (Bảng dữ liệu) trong MongoDB

#### Collection 1: `users` (Người dùng / Ứng viên)

| Trường       | Kiểu             | Ghi chú                            |
| -------------- | ----------------- | ----------------------------------- |
| `name`       | String            | Bắt buộc                          |
| `email`      | String            | Unique, lowercase                   |
| `password`   | String            | Băm bcrypt                         |
| `phone`      | String            | Bắt buộc                          |
| `role`       | String            | Mặc định `"user"`              |
| `degree`     | String (enum)     | Trung học, Cử nhân, Thạc sĩ... |
| `field`      | String            | Chuyên ngành                      |
| `level`      | String            | Cấp bậc mong muốn                |
| `cvUrl`      | String            | Đường dẫn file CV đã upload   |
| `address`    | String            | Địa chỉ                          |
| `image`      | String            | Ảnh đại diện (avatar)           |
| `savedJobs`  | [ObjectId → Job] | Mảng ID các việc đã lưu       |
| `timestamps` | auto              | createdAt, updatedAt                |

#### Collection 2: `companies` (Tài khoản đăng nhập doanh nghiệp)

| Trường        | Kiểu   | Ghi chú                          |
| --------------- | ------- | --------------------------------- |
| `fullName`    | String  | Tên người đại diện          |
| `companyName` | String  | Tên công ty                     |
| `email`       | String  | Unique — dùng để đăng nhập |
| `password`    | String  | Băm bcrypt                       |
| `role`        | String  | Mặc định `"recruiter"`       |
| `verified`    | Boolean | Trạng thái xác minh            |

#### Collection 3: `recruiters` (Hồ sơ chi tiết công ty)

| Trường                          | Kiểu               | Ghi chú                          |
| --------------------------------- | ------------------- | --------------------------------- |
| `companyId`                     | ObjectId → Company | Liên kết 1-1 với bảng Company |
| `companyName`                   | String              | Tên công ty                     |
| `namemanage`                    | String              | Tên người quản lý            |
| `logo`                          | String              | Đường dẫn ảnh logo           |
| `phone`, `email`, `website` | String              | Thông tin liên hệ              |
| `description`                   | String              | Mô tả công ty                  |
| `address`                       | String              | Địa chỉ                        |
| `image`                         | String              | Ảnh bìa                         |
| `employees`                     | String              | Quy mô nhân sự                 |
| `followers`                     | [ObjectId → User]  | Mảng user theo dõi              |

#### Collection 4: `jobs` (Tin tuyển dụng)

| Trường                       | Kiểu                    | Ghi chú                              |
| ------------------------------ | ------------------------ | ------------------------------------- |
| `title`                      | String                   | Tiêu đề vị trí                   |
| `description`                | String                   | Mô tả công việc                   |
| `salary`                     | { min, max, negotiable } | Mức lương                          |
| `category`                   | String                   | Danh mục ngành nghề                |
| `level`                      | String (enum)            | Thực tập → Giám đốc             |
| `type`                       | String (enum)            | On-site / Remote / Hybrid             |
| `time`                       | String (enum)            | Toàn thời gian / Bán thời gian... |
| `experiences`                | String                   | Yêu cầu kinh nghiệm                |
| `provinceCode`, `district` | String                   | Địa điểm làm việc               |
| `recruiter`                  | ObjectId → Recruiter    | Hồ sơ công ty                      |
| `company`                    | ObjectId → Company      | Tài khoản công ty                  |
| `visible`                    | Boolean                  | Ẩn/Hiện tin                         |
| `slot`                       | Number                   | Số lượng tuyển                    |
| `degree`                     | String (enum)            | Yêu cầu bằng cấp                  |
| `deadline`                   | Date                     | Hạn nộp hồ sơ                     |

#### Collection 5: `applies` (Đơn ứng tuyển)

| Trường      | Kiểu               | Ghi chú                                                            |
| ------------- | ------------------- | ------------------------------------------------------------------- |
| `userId`    | ObjectId → User    | Người nộp đơn                                                  |
| `jobId`     | ObjectId → Job     | Công việc ứng tuyển                                             |
| `companyId` | ObjectId → Company | Công ty tiếp nhận                                                |
| `userCvUrl` | String              | Đường dẫn file CV                                               |
| `status`    | String              | "Đang chờ duyệt" / "Đã xem" / "Chờ phỏng vấn" / "Từ chối" |

#### Collection 6: `industries` (Danh mục ngành nghề)

| Trường        | Kiểu  | Ghi chú |
| --------------- | ------ | -------- |
| `name`        | String | Unique   |
| `description` | String | Mô tả  |

### 1.3 — Sơ đồ quan hệ giữa các Collection

```
  User ──────── 1:N ────── Apply ──── N:1 ──── Job
   │                        │                    │
   │ savedJobs (N:N)        │ companyId           │ recruiter
   │                        ▼                    ▼
   └───────────────► Job   Company ◄──── 1:1 ── Recruiter
                                                   │
                     Industry (Danh mục độc lập)    │ followers
                                                   ▼
                                                 [User]
```

### 1.4 — Bản đồ RESTful API Endpoints

| Tiền tố        | Phương thức | Endpoint                         | Mô tả                               | Middleware                      |
| ---------------- | -------------- | -------------------------------- | ------------------------------------- | ------------------------------- |
| `/api/user`    | POST           | `/register`                    | Đăng ký ứng viên                 | Không                          |
| `/api/user`    | POST           | `/login`                       | Đăng nhập ứng viên               | Không                          |
| `/api/user`    | GET            | `/get-profile`                 | Lấy thông tin cá nhân             | `authUser`                    |
| `/api/user`    | PUT            | `/update-profile`              | Cập nhật hồ sơ + upload avatar/CV | `authUser` + `multer`       |
| `/api/user`    | POST           | `/save-job`                    | Lưu/Bỏ lưu tin tuyển dụng        | `authUser`                    |
| `/api/user`    | GET            | `/check-saved/:jobId`          | Kiểm tra đã lưu chưa             | `authUser`                    |
| `/api/user`    | GET            | `/get-saved-jobs`              | Danh sách việc đã lưu            | `authUser`                    |
| `/api/company` | POST           | `/register`                    | Đăng ký doanh nghiệp              | Không                          |
| `/api/company` | POST           | `/login`                       | Đăng nhập doanh nghiệp            | Không                          |
| `/api/company` | GET            | `/profile`                     | Lấy hồ sơ công ty                 | `protectCompany`              |
| `/api/company` | PUT            | `/update-profile`              | Cập nhật hồ sơ công ty + logo    | `protectCompany` + `multer` |
| `/api/company` | POST           | `/post-job`                    | Đăng tin tuyển dụng mới          | `protectCompany`              |
| `/api/company` | GET            | `/list-jobs`                   | Danh sách tin đã đăng            | `protectCompany`              |
| `/api/company` | POST           | `/change-job`                  | Ẩn/Hiện tin                         | `protectCompany`              |
| `/api/company` | DELETE         | `/delete/:id`                  | Xóa tin                              | `protectCompany`              |
| `/api/jobs`    | GET            | `/all`                         | Lấy tất cả việc làm (public)     | Không                          |
| `/api/jobs`    | GET            | `/:id`                         | Xem chi tiết 1 job                   | Không                          |
| `/api/apply`   | POST           | `/add`                         | Nộp đơn ứng tuyển                | `authUser`                    |
| `/api/apply`   | GET            | `/check-applied/:jobId`        | Kiểm tra đã ứng tuyển chưa      | `authUser`                    |
| `/api/apply`   | GET            | `/user-applications`           | Lịch sử ứng tuyển của user       | `authUser`                    |
| `/api/apply`   | DELETE         | `/delete/:id`                  | Hủy đơn ứng tuyển                | `authUser`                    |
| `/api/apply`   | GET            | `/recruiter/applications`      | Danh sách ứng viên nộp vào       | `protectCompany`              |
| `/api/apply`   | PUT            | `/recruiter/update-status/:id` | Duyệt/Từ chối đơn                | `protectCompany`              |
| `/api/admin`   | GET            | `/stats`                       | Thống kê tổng quan                 | `protectAdmin`                |
| `/api/admin`   | GET            | `/accounts`                    | Danh sách tài khoản                | `protectAdmin`                |
| `/api/admin`   | POST           | `/delete-account`              | Xóa tài khoản                      | `protectAdmin`                |
| `/api/admin`   | GET            | `/applications`                | Tất cả đơn ứng tuyển            | `protectAdmin`                |
| `/api/admin`   | DELETE         | `/delete-application/:id`      | Xóa đơn ứng tuyển                | `protectAdmin`                |
| `/api/admin`   | GET            | `/list-industry`               | Danh sách ngành nghề               | Không                          |
| `/api/admin`   | POST           | `/add-industry`                | Thêm ngành nghề                    | `protectAdmin`                |
| `/api/admin`   | DELETE         | `/delete-industry/:id`         | Xóa ngành nghề                     | `protectAdmin`                |

---

## GIAI ĐOẠN 2 — Khởi tạo dự án & Cấu hình môi trường

### 2.1 — Tạo cấu trúc thư mục

```bash
mkdir BotCV_Project
cd BotCV_Project
```

### 2.2 — Khởi tạo Backend (`server/`)

```bash
mkdir server
cd server
npm init -y
```

**Cài đặt dependencies:**

```bash
# Dependencies chính
npm install express mongoose dotenv cors bcrypt jsonwebtoken multer socket.io node-cron nodemailer @sentry/node

# Dev dependency (tự động restart khi code thay đổi)
npm install --save-dev nodemon
```

**Chỉnh sửa `server/package.json`:**

```json
{
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

**Tạo cấu trúc thư mục con:**

```bash
mkdir config controllers middleware models routes uploads uploads/avatar uploads/cv
```

**Tạo file `server/.env`:**

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/job-portal?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
```

### 2.3 — Khởi tạo Frontend (`client/`)

```bash
cd ..
npm create vite@latest client -- --template react
cd client
```

**Cài đặt dependencies:**

```bash
# Dependencies chính
npm install react-router-dom axios lucide-react react-toastify dayjs @mui/material @emotion/react @emotion/styled

# Tailwind CSS v4 + PostCSS
npm install tailwindcss @tailwindcss/postcss postcss autoprefixer
```

**Tạo file `client/.env`:**

```env
VITE_BACKEND_URL=http://localhost:5000
```

> **⚡ Kết quả sau Giai đoạn 2:**
>
> ```
> BotCV_Project/
> ├── server/           ← Backend (Node.js + Express)
> │   ├── config/
> │   ├── controllers/
> │   ├── middleware/
> │   ├── models/
> │   ├── routes/
> │   ├── uploads/avatar/
> │   ├── uploads/cv/
> │   ├── server.js     ← (sẽ tạo ở Giai đoạn 6)
> │   ├── package.json
> │   └── .env
> └── client/           ← Frontend (React + Vite)
>     ├── src/
>     ├── package.json
>     └── .env
> ```

---

## GIAI ĐOẠN 3 — Backend — Kết nối Database & Models

> **Thứ tự**: `config/db.js` ➔ Từng Model một (User → Company → Recruiter → Job → Apply → Industry)

### 3.1 — Kết nối MongoDB (`server/config/db.js`)

```js
import mongoose from "mongoose";

const connectDB = async () => {
    // Lắng nghe sự kiện kết nối
    mongoose.connection.on('connected', () => {
        console.log('✅ Đã kết nối thành công đến MongoDB Atlas');
    });
    mongoose.connection.on('error', (err) => {
        console.log('❌ Lỗi kết nối MongoDB:', err);
    });

    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`📡 Host: ${conn.connection.host}`);
        console.log(`📂 Database: ${conn.connection.name}`);
    } catch (error) {
        console.error("❌ Không thể kết nối:", error.message);
        process.exit(1);  // Thoát nếu không kết nối được
    }
}

export default connectDB;
```

**Tại sao làm bước này trước?**
Vì tất cả Models, Controllers đều phụ thuộc vào kết nối DB. Nếu không kết nối được thì không test được gì.

### 3.2 — Viết các Mongoose Schema (`server/models/`)

**Thứ tự viết Model** (theo chuỗi phụ thuộc):

1. `UserModel.js` — Không phụ thuộc ai
2. `CompanyModel.js` — Không phụ thuộc ai
3. `RecruiterModel.js` — Phụ thuộc Company (có `companyId` ref)
4. `IndustryModel.js` — Không phụ thuộc ai
5. `JobModel.js` — Phụ thuộc Recruiter + Company (có ref)
6. `ApplyModel.js` — Phụ thuộc User + Job + Company (có ref)

**Ví dụ — `UserModel.js`:**

```js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: [true, 'Vui lòng nhập tên'] },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    role: { type: String, default: "user" },
    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
  
    // Trường hồ sơ cá nhân
    degree: { type: String, enum: ["Trung học", "Phổ thông", "Cử nhân", "Kỹ sư", "Thạc sĩ", "Tiến sĩ"], default: null },
    field: { type: String, default: null },
    level: { type: String, default: null },
    cvUrl: { type: String, default: null },
    address: { type: String, default: null },
    image: { type: String, default: "" }
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
export default User;
```

**Ví dụ — `JobModel.js`:**

```js
import mongoose from "mongoose";

const JobSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    salary: {
        min: { type: Number },
        max: { type: Number },
        negotiable: { type: Boolean, default: false }
    },
    category: { type: String, required: true },
    level: { type: String, enum: ['Thực tập', 'Nhân viên', 'Trưởng phòng', 'Quản lý', 'Phó giám đốc', 'Giám đốc'] },
    type: { type: String, enum: ['On-site', 'Remote', 'Hybrid'] },
    time: { type: String, enum: ['Toàn thời gian', 'Bán thời gian', 'Thực tập', 'Freelance', 'Khác'] },
    experiences: { type: String, required: true },
    provinceCode: { type: String, required: true },
    district: { type: String, required: true },
    recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter' },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    visible: { type: Boolean, default: true },
    slot: { type: Number, required: true },
    degree: { type: String, enum: ['Không yêu cầu', 'Trung học', 'Phổ thông', 'Đại học', 'Thạc sĩ', 'Tiến sĩ'] },
    deadline: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now }
});

const Job = mongoose.model("Job", JobSchema);
export default Job;
```

> Các Model còn lại (`CompanyModel.js`, `RecruiterModel.js`, `ApplyModel.js`, `IndustryModel.js`) viết theo mẫu tương tự dựa trên bảng thiết kế ở Giai đoạn 1.2.

---

## GIAI ĐOẠN 4 — Backend — Middleware xác thực & Upload file

> **Thứ tự**: `authMiddleware.js` (JWT User + Company) ➔ `authAdmin.js` (JWT Admin) ➔ `multer.js` + `uploadMiddleware.js` (Upload file)

### 4.1 — Middleware xác thực JWT cho User & Company (`authMiddleware.js`)

```js
import jwt from "jsonwebtoken";
import Company from '../models/CompanyModel.js';

// Middleware cho Ứng viên (User)
const authUser = async (req, res, next) => {
    try {
        const token = req.headers.token || req.headers.authorization?.split(" ")[1];
        if (!token) {
            return res.json({ success: false, message: "Vui lòng đăng nhập lại!" });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = { id: decoded.id };
        next();
    } catch (error) {
        res.status(401).json({ success: false, message: "Token không hợp lệ!" });
    }
}

// Middleware cho Doanh nghiệp (Company/Recruiter)
export const protectCompany = async (req, res, next) => {
    try {
        const token = req.headers.token || req.headers.authorization?.split(" ")[1];
        if (!token) {
            return res.json({ success: false, message: "Vui lòng đăng nhập lại!" });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const company = await Company.findById(decoded.id).select('-password');
        if (!company) {
            return res.json({ success: false, message: "Tài khoản không tồn tại!" });
        }
        req.company = company;  // Gắn company vào request
        next();
    } catch (error) {
        res.json({ success: false, message: "Phiên đăng nhập hết hạn!" });
    }
};

export default authUser;
```

**Điểm khác biệt giữa 2 middleware:**

- `authUser`: Chỉ giải mã token và gán `req.user = { id }` — đơn giản, nhẹ.
- `protectCompany`: Giải mã token **+ truy vấn DB** để lấy toàn bộ thông tin công ty gán vào `req.company` — để controller dùng `req.company._id`.

### 4.2 — Middleware xác thực Admin (`authAdmin.js`)

```js
import jwt from "jsonwebtoken";

export const protectAdmin = async (req, res, next) => {
    try {
        const token = req.headers.token || req.headers.authorization?.split(" ")[1];
        if (!token) {
            return res.status(401).json({ success: false, message: "Vui lòng đăng nhập!" });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
        // Kiểm tra role phải là 'admin'
        if (decoded.role !== "admin") {
            return res.status(403).json({ success: false, message: "Truy cập bị từ chối!" });
        }
        req.admin = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: "Phiên hết hạn!" });
    }
};
```

### 4.3 — Middleware Upload File (`multer.js` và `uploadMiddleware.js`)

**`multer.js`** — Dùng cho upload logo công ty (1 file đơn giản):

```js
import multer from 'multer';

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});

const upload = multer({ storage });
export default upload;
```

**`uploadMiddleware.js`** — Dùng cho upload avatar + CV (phân loại thư mục, lọc file):

```js
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Phân loại tự động: ảnh → uploads/avatar, CV → uploads/cv
        if (file.fieldname === "image") {
            cb(null, 'uploads/avatar');
        } else {
            cb(null, 'uploads/cv');
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// Chỉ cho phép PDF, JPG, JPEG, PNG
const fileFilter = (req, file, cb) => {
    const allowed = /pdf|jpg|jpeg|png/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error('Chỉ chấp nhận PDF, JPG hoặc PNG'));
};

const upload = multer({ storage, fileFilter });
export default upload;
```

---

## GIAI ĐOẠN 5 — Backend — Controllers & Routes

> **Thứ tự viết Controller**: UserController ➔ companyController ➔ JobController ➔ ApplyController ➔ AdminController
> (Viết xong 1 Controller thì viết Route tương ứng luôn, test bằng Postman trước khi sang cái tiếp theo)

### 5.1 — UserController (8 hàm)

| # | Hàm                  | Chức năng                                                                                    |
| - | --------------------- | ---------------------------------------------------------------------------------------------- |
| 1 | `registerUser`      | Tạo tài khoản mới, băm password bằng `bcrypt`, trả về JWT token                      |
| 2 | `loginUser`         | Xác thực email/password, trả về JWT token + role                                           |
| 3 | `getProfileUser`    | Lấy thông tin cá nhân (trừ password)                                                      |
| 4 | `updateProfileUser` | Cập nhật hồ sơ + xử lý upload avatar (`req.files.image`) và CV (`req.files.cvFile`) |
| 5 | `toggleSaveJob`     | Lưu hoặc bỏ lưu 1 tin tuyển dụng (toggle)                                                |
| 6 | `checkSavedStatus`  | Kiểm tra user đã lưu job chưa                                                             |
| 7 | `getSavedJobs`      | Lấy danh sách jobs đã lưu (populate thông tin)                                           |
| 8 | `getAllUsers`       | [Admin] Lấy danh sách tất cả user                                                          |

**Mẫu code quan trọng — Đăng ký (băm mật khẩu + tạo JWT):**

```js
export const registerUser = async (req, res) => {
    const { name, email, password, phone } = req.body;
  
    // 1. Kiểm tra email trùng
    const userExists = await User.findOne({ email });
    if (userExists) return res.json({ success: false, message: "Email đã được đăng ký!" });
  
    // 2. Băm mật khẩu
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
  
    // 3. Tạo user
    const user = await new User({ name, email, password: hashedPassword, phone, role: "user" }).save();
  
    // 4. Tạo JWT token (chứa id + role, hết hạn 30 ngày)
    const token = jwt.sign({ id: String(user._id), role: user.role }, process.env.JWT_SECRET, { expiresIn: '30d' });
  
    res.json({ success: true, token, role: user.role, user: { id: user._id, name, email } });
};
```

### 5.2 — companyController (8 hàm)

| # | Hàm                     | Chức năng                                                                |
| - | ------------------------ | -------------------------------------------------------------------------- |
| 1 | `resgisterCompany`     | Đăng ký công ty (tạo bản ghi Company + Recruiter profile cùng lúc) |
| 2 | `loginCompany`         | Đăng nhập, trả token với `role: 'recruiter'`                        |
| 3 | `getCompanyProfile`    | Lấy thông tin Company + Recruiter profile                                |
| 4 | `postJob`              | Tạo tin tuyển dụng mới                                                 |
| 5 | `getCompanyPostedJobs` | Danh sách tin do công ty đăng                                          |
| 6 | `changeJobStatus`      | Ẩn/Hiện tin                                                              |
| 7 | `deleteJobs`           | Xóa tin                                                                   |
| 8 | `updateCompanyProfile` | Cập nhật hồ sơ công ty + upload logo                                  |

**Điểm đặc biệt:** Khi đăng ký công ty, hệ thống **tự động tạo cả 2 bản ghi** (Company + Recruiter):

```js
// Tạo tài khoản đăng nhập
const newCompany = new Company({ fullName, companyName, email, password: hashedPassword });
await newCompany.save();

// Tạo hồ sơ chi tiết liên kết
const newRecruiterProfile = new Recruiter({
    companyId: newCompany._id,
    companyName, namemanage: fullName, email
});
await newRecruiterProfile.save();
```

### 5.3 — JobController (2 hàm - Public)

| # | Hàm           | Chức năng                                                                |
| - | -------------- | -------------------------------------------------------------------------- |
| 1 | `getJobs`    | Lấy tất cả jobs (chỉ `visible: true`), populate thông tin recruiter |
| 2 | `getJobById` | Lấy chi tiết 1 job theo ID                                               |

### 5.4 — ApplyController (6 hàm)

Phân 2 nhóm rõ ràng:

- **Cho Ứng viên**: `applyForJob`, `checkAppliedStatus`, `getUserApplications`, `deleteApplication`
- **Cho Nhà tuyển dụng**: `getRecruiterApplications`, `updateApplicationStatus`

### 5.5 — AdminController (8 hàm)

| Nhóm                       | Hàm                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------- |
| **Thống kê**        | `getAdminStats` — `Promise.all()` đếm đồng thời User, Company, Job, Apply |
| **Tài khoản**       | `getAllAccounts`, `deleteAccount`                                               |
| **Đơn ứng tuyển** | `getAllApplicationsAdmin`, `deleteApplicationAdmin`                             |
| **Ngành nghề**      | `getIndustry`, `addIndustry`, `deleteIndustry`                                |

### 5.6 — Viết Routes tương ứng

Mỗi Route file làm 3 việc:

1. Import controller functions
2. Import middleware phù hợp
3. Khai báo `router.get/post/put/delete(path, middleware, controller)`

**Ví dụ — `ApplyRoute.js`:**

```js
import express from 'express';
import { applyForJob, checkAppliedStatus, getUserApplications, deleteApplication,
         getRecruiterApplications, updateApplicationStatus } from '../controllers/ApplyController.js';
import authUser, { protectCompany } from '../middleware/authMiddleware.js';

const router = express.Router();

// Route cho Ứng viên
router.post('/add', authUser, applyForJob);
router.get('/check-applied/:jobId', authUser, checkAppliedStatus);
router.get('/user-applications', authUser, getUserApplications);
router.delete('/delete/:id', authUser, deleteApplication);

// Route cho Nhà tuyển dụng
router.get('/recruiter/applications', protectCompany, getRecruiterApplications);
router.put('/recruiter/update-status/:id', protectCompany, updateApplicationStatus);

export default router;
```

---

## GIAI ĐOẠN 6 — Backend — File khởi động `server.js`

Đây là file **cuối cùng** bạn viết ở Backend, vì nó gom tất cả lại:

```js
import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./config/db.js";
import userRouter from "./routes/UserRoute.js";
import jobRouter from "./routes/JobRoute.js";
import recruiterRouter from './routes/RecruiterRoute.js';
import adminRouter from './routes/AdminRoute.js';
import companyRouter from './routes/companyRoutes.js';
import ApplyRoute from "./routes/ApplyRoute.js";

const app = express();

// 1. Kết nối Database
connectDB();

// 2. Cấu hình CORS (chỉ cho phép Frontend truy cập)
const allowedOrigins = ['http://localhost:5173', 'https://bot-cv-project.vercel.app'];
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.indexOf(origin) !== -1) callback(null, true);
        else callback(new Error('Not allowed by CORS'));
    },
    credentials: true
}));

// 3. Parse JSON body
app.use(express.json());

// 4. Phục vụ file tĩnh (ảnh, CV đã upload)
app.use('/uploads', express.static('uploads'));

// 5. Gắn Routes
app.use("/api/user", userRouter);
app.use("/api/jobs", jobRouter);
app.use("/api/company", companyRouter);
app.use('/api/recruiter', recruiterRouter);
app.use("/api/admin", adminRouter);
app.use("/api/apply", ApplyRoute);

// 6. Route kiểm tra mặc định
app.get("/", (req, res) => res.send("🚀 Server BotCV đang hoạt động!"));

// 7. Lắng nghe cổng
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server chạy tại cổng: ${PORT}`));
```

**🧪 Checkpoint — Test Backend hoàn chỉnh:**

```bash
cd server
npm run dev
```

Mở Postman, test lần lượt:

- `POST http://localhost:5000/api/user/register` → tạo 1 user
- `POST http://localhost:5000/api/user/login` → lấy token
- `GET http://localhost:5000/api/user/get-profile` (headers: `token: <token>`) → xem profile
- `POST http://localhost:5000/api/company/register` → tạo 1 công ty

> **✅ Khi tất cả API trả về đúng kết quả → Backend hoàn tất → Chuyển sang Frontend.**

---

## GIAI ĐOẠN 7 — Frontend — Nền tảng & Cấu hình

### 7.1 — Cấu hình Tailwind CSS v4

**`postcss.config.js`:**

```js
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  }
}
```

**`src/index.css`:**

```css
@import "tailwindcss";
```

### 7.2 — Cấu trúc thư mục Frontend

```
client/src/
├── assets/              ← Hình ảnh tĩnh (logo, hero banner)
├── components/          ← Components dùng chung
│   ├── Navbar.jsx
│   ├── Footer.jsx
│   ├── Hero.jsx
│   ├── JobCard.jsx
│   ├── JobList.jsx
│   ├── JobLogin.jsx         ← Modal đăng nhập User
│   ├── ProtectedRoute.jsx   ← Guard route theo role
│   └── AdminRoute.jsx
├── context/
│   └── AppContext.jsx       ← Global state (token, role, userData)
├── pages/
│   ├── Home.jsx
│   ├── ApplyJob.jsx         ← Chi tiết job + Nộp CV
│   ├── Applications.jsx     ← Lịch sử ứng tuyển
│   ├── SavedJobs.jsx        ← Việc đã lưu
│   ├── Login.jsx
│   ├── Profile.jsx          ← Form chỉnh sửa hồ sơ
│   ├── ViewProfile.jsx      ← Xem hồ sơ cá nhân
│   ├── RecruiterLogin.jsx   ← Đăng nhập doanh nghiệp
│   ├── Recuiter/            ← Nhóm trang nhà tuyển dụng
│   │   ├── Dashboard.jsx
│   │   ├── DashboardHome.jsx
│   │   ├── AddJob.jsx
│   │   ├── ManageJobs.jsx
│   │   ├── CompanyProfile.jsx
│   │   └── ViewApplication.jsx
│   └── Admin/               ← Nhóm trang quản trị
│       ├── AdminHome.jsx
│       ├── AdminDashBoard.jsx
│       ├── AdminListAccount.jsx
│       ├── AdminListIndustry.jsx
│       └── AdminListApply.jsx
├── App.jsx                  ← Routing chính
├── App.css
└── main.jsx                 ← Entry point (wrap AppContextProvider)
```

---

## GIAI ĐOẠN 8 — Frontend — Context toàn cục & Routing

> **Thứ tự**: `AppContext.jsx` ➔ `ProtectedRoute.jsx` ➔ `main.jsx` ➔ `App.jsx`

### 8.1 — AppContext — Trung tâm quản lý trạng thái

Nhiệm vụ:

1. Lưu trữ `token`, `role`, `userData` → đồng bộ với `localStorage` (giữ phiên khi F5)
2. Hàm `loadUserProfileData()` → tự gọi API lấy profile khi mở ứng dụng
3. Hàm `logout()` → xóa hết state và localStorage
4. Đếm số đơn ứng tuyển / số việc đã lưu (hiển thị trên Navbar)

**Điểm quan trọng — Phân biệt API endpoint theo role:**

```js
const endpoint = (role === 'admin' || role === 'user')
    ? '/api/user/get-profile'    // API cho ứng viên
    : '/api/company/profile';    // API cho nhà tuyển dụng
```

### 8.2 — ProtectedRoute — Bảo vệ route theo phân quyền

```jsx
const ProtectedRoute = ({ children, allowedRoles }) => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token) return <Navigate to="/" replace />  // Chưa đăng nhập → về trang chủ
    if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to="/" replace />  // Sai role → đẩy ra

    return children;  // Hợp lệ → render nội dung
}
```

### 8.3 — App.jsx — Cấu hình Routing toàn bộ ứng dụng

```jsx
<Routes>
    {/* PUBLIC - Ai cũng xem được */}
    <Route path='/' element={<Home />} />
    <Route path='/apply-job/:id' element={<ApplyJob />} />
    <Route path='/recruiter-login' element={<RecruiterLogin />} />

    {/* CHỈ USER */}
    <Route path='/applications' element={<ProtectedRoute allowedRoles={['user']}><Applications /></ProtectedRoute>} />
    <Route path='/saved-jobs' element={<ProtectedRoute allowedRoles={['user']}><SavedJobs /></ProtectedRoute>} />
    <Route path='/profile' element={<ProtectedRoute allowedRoles={['user']}><ViewProfile /></ProtectedRoute>} />
    <Route path='/edit-profile' element={<ProtectedRoute allowedRoles={['user']}><Profile /></ProtectedRoute>} />

    {/* CHỈ RECRUITER — Dùng Nested Routes */}
    <Route path='/dashboard' element={<ProtectedRoute allowedRoles={['recruiter']}><Dashboard /></ProtectedRoute>}>
        <Route index element={<DashboardHome />} />
        <Route path='add-job' element={<AddJob />} />
        <Route path='manage-jobs' element={<ManageJobs />} />
        <Route path='company-profile' element={<CompanyProfile />} />
        <Route path='view-applications' element={<ViewApplication />} />
    </Route>

    {/* CHỈ ADMIN — Nested Routes */}
    <Route path='/dashboard-admin' element={<ProtectedRoute allowedRoles={['admin']}><AdminHome /></ProtectedRoute>}>
        <Route index element={<AdminDashBoard />} />
        <Route path='list-account' element={<AdminListAccount />} />
        <Route path='list-industry' element={<AdminListIndustry />} />
        <Route path='list-apply' element={<AdminListApply />} />
    </Route>

    {/* 404 */}
    <Route path='*' element={<div>404 - Trang không tồn tại</div>} />
</Routes>
```

**Lưu ý quan trọng:** Navbar và Footer được ẩn ở trang Dashboard (Recruiter & Admin) nhờ kiểm tra `location.pathname`:

```js
const isHiddenLayout = location.pathname.startsWith('/dashboard-admin') || location.pathname.startsWith('/dashboard');
```

---

## GIAI ĐOẠN 9 — Frontend — Components dùng chung

> Viết theo thứ tự: `Navbar` ➔ `Footer` ➔ `Hero` ➔ `JobCard` ➔ `JobList` ➔ `JobLogin` (Modal)

### 9.1 — Navbar — Thanh điều hướng thông minh

Hiển thị khác nhau tùy vào trạng thái đăng nhập và vai trò:

- **Chưa đăng nhập**: Nút "Đăng nhập" + "Nhà tuyển dụng?"
- **User đã đăng nhập**: Hiện "Đã ứng tuyển (n)" + "Đã lưu (n)" + Avatar dropdown
- **Recruiter đã đăng nhập**: Nút "Quản lý tuyển dụng" + Avatar dropdown
- **Admin đã đăng nhập**: Nút "Quản trị hệ thống" + Avatar dropdown

### 9.2 — JobLogin — Modal đăng nhập/đăng ký Ứng viên

- 2 tab: "Đăng nhập" / "Đăng ký"
- Gọi `POST /api/user/login` hoặc `POST /api/user/register`
- Khi thành công: set `token`, `role`, `userData` vào Context
- Overlay modal che phủ toàn bộ trang

### 9.3 — JobCard — Card hiển thị tin tuyển dụng

Hiển thị: Logo công ty, Tên vị trí, Tên công ty, Địa điểm, Mức lương, Loại công việc.

---

## GIAI ĐOẠN 10 — Frontend — Luồng Ứng viên (User)

| Trang                 | File                 | Chức năng                                                                        |
| --------------------- | -------------------- | ---------------------------------------------------------------------------------- |
| Trang chủ            | `Home.jsx`         | Hero + Tìm kiếm + Danh sách jobs                                                |
| Chi tiết job         | `ApplyJob.jsx`     | Mô tả công việc + Nút "Ứng tuyển" + Nút "Lưu"                             |
| Nộp CV               | (trong ApplyJob)     | Chọn CV từ profile hoặc upload file mới → `POST /api/apply/add`             |
| Lịch sử ứng tuyển | `Applications.jsx` | Bảng danh sách đơn + trạng thái (Chờ duyệt/Đã xem/Phỏng vấn/Từ chối) |
| Việc đã lưu       | `SavedJobs.jsx`    | Danh sách tin đã đánh dấu "lưu"                                             |
| Xem hồ sơ           | `ViewProfile.jsx`  | Hiển thị thông tin cá nhân dạng read-only                                    |
| Sửa hồ sơ          | `Profile.jsx`      | Form chỉnh sửa thông tin + upload ảnh đại diện + upload CV mới             |

---

## GIAI ĐOẠN 11 — Frontend — Luồng Nhà tuyển dụng (Recruiter)

Toàn bộ nằm trong layout `Dashboard.jsx` (sidebar + `<Outlet />`):

| Trang                   | File                    | Chức năng                                                                                                |
| ----------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| Đăng nhập/Đăng ký | `RecruiterLogin.jsx`  | 2 tab Đăng nhập/Đăng ký doanh nghiệp                                                                |
| Tổng quan              | `DashboardHome.jsx`   | Thẻ thống kê: Số tin, Số ứng viên                                                                   |
| Đăng tin mới         | `AddJob.jsx`          | Form tạo tin (tiêu đề, mô tả, lương, địa điểm, hạn nộp...) → `POST /api/company/post-job` |
| Quản lý tin           | `ManageJobs.jsx`      | Danh sách tin đã đăng + nút Ẩn/Hiện + nút Xóa                                                    |
| Hồ sơ công ty        | `CompanyProfile.jsx`  | Form cập nhật thông tin công ty + upload logo                                                          |
| Xem ứng viên          | `ViewApplication.jsx` | Bảng ứng viên + Trạng thái + Xem CV + Nút duyệt/từ chối                                           |

---

## GIAI ĐOẠN 12 — Frontend — Luồng Quản trị viên (Admin)

Toàn bộ nằm trong layout `AdminHome.jsx` (sidebar + `<Outlet />`):

| Trang             | File                      | Chức năng                                              |
| ----------------- | ------------------------- | -------------------------------------------------------- |
| Dashboard         | `AdminDashBoard.jsx`    | 4 thẻ thống kê (Users, Companies, Jobs, Applications) |
| Quản lý TK      | `AdminListAccount.jsx`  | 2 tab: Danh sách User + Danh sách Company + nút Xóa  |
| Ngành nghề      | `AdminListIndustry.jsx` | Form thêm mới + Danh sách ngành + nút Xóa          |
| Đơn ứng tuyển | `AdminListApply.jsx`    | Bảng tất cả đơn trên hệ thống + nút Xóa        |

**Tạo tài khoản Admin:** Vì không có trang đăng ký Admin trên giao diện, bạn tạo thủ công bằng cách:

1. Dùng Postman gọi `POST /api/user/register` với body bình thường
2. Vào MongoDB Atlas → Collection `users` → Sửa trường `role` từ `"user"` thành `"admin"`

---

## GIAI ĐOẠN 13 — Kiểm thử & Bảo mật

### Checklist kiểm thử

- [ ] Đăng ký User mới → Đăng nhập → Xem profile → Cập nhật avatar + CV
- [ ] Tìm kiếm việc làm → Xem chi tiết → Nộp đơn ứng tuyển
- [ ] Nộp lại cùng 1 job → Phải báo "Bạn đã ứng tuyển rồi!"
- [ ] Lưu việc → Vào "Đã lưu" kiểm tra → Bỏ lưu → Kiểm tra lại
- [ ] Đăng ký Company → Đăng nhập → Cập nhật hồ sơ công ty + Logo
- [ ] Đăng tin tuyển dụng mới → Xem trong "Quản lý tin" → Ẩn tin → Kiểm tra trang chủ
- [ ] Xóa tin tuyển dụng → Xác nhận đã biến mất
- [ ] Vào "Xem ứng viên" → Đổi trạng thái sang "Chờ phỏng vấn" → Kiểm tra bên phía ứng viên
- [ ] Đăng nhập Admin → Xem thống kê → Xóa 1 tài khoản user → Kiểm tra
- [ ] Thêm ngành nghề mới → Xóa ngành nghề
- [ ] **Kiểm tra phân quyền**: User truy cập `/dashboard` → phải bị đẩy về `/`
- [ ] **Kiểm tra phân quyền**: Recruiter truy cập `/dashboard-admin` → phải bị đẩy về `/`
- [ ] Upload file `.exe` → phải bị từ chối

### Xử lý bảo mật

| Vấn đề               | Giải pháp trong dự án                 |
| ----------------------- | ----------------------------------------- |
| Lộ mật khẩu          | Băm bằng `bcrypt` trước khi lưu DB |
| Giả mạo người dùng | Xác thực JWT token mỗi request         |
| Truy cập trái phép   | Phân quyền 3 cấp bằng middleware      |
| Lộ biến môi trường | File `.env` nằm trong `.gitignore`   |
| CORS tấn công         | Chỉ cho phép domain Frontend cụ thể   |
| Upload file nguy hiểm  | `fileFilter` chỉ cho phép PDF/JPG/PNG |

---

## GIAI ĐOẠN 14 — Triển khai (Deployment)

### 14.1 — Database: MongoDB Atlas

1. Tạo tài khoản tại [mongodb.com](https://www.mongodb.com/cloud/atlas)
2. Tạo Cluster (Free Tier M0)
3. Tạo Database User (username + password)
4. Network Access → cho phép IP `0.0.0.0/0`
5. Lấy Connection String → Dán vào biến `MONGODB_URI`

### 14.2 — Backend: Render.com

1. Tạo tài khoản [render.com](https://render.com)
2. New → Web Service → Kết nối GitHub repo
3. Cấu hình:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
4. Environment Variables:
   - `MONGODB_URI` = `<connection string>`
   - `PORT` = `5000`
   - `JWT_SECRET` = `<your secret>`

### 14.3 — Frontend: Vercel

1. Tạo tài khoản [vercel.com](https://vercel.com)
2. Import → GitHub repo
3. Cấu hình:
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Environment Variables:
   - `VITE_BACKEND_URL` = `https://your-backend.onrender.com`

### 14.4 — Sau khi deploy, nhớ:

- Cập nhật `allowedOrigins` trong `server.js` thêm domain Vercel
- Test toàn bộ luồng trên môi trường production

---

## CÂU LỆNH CHẠY DỰ ÁN (Tổng kết)

```bash
# Terminal 1 — Chạy Backend
cd server
npm run dev
# → Server chạy tại http://localhost:5000

# Terminal 2 — Chạy Frontend
cd client
npm run dev
# → Frontend chạy tại http://localhost:5173
```

> **Lưu ý:** Nếu clone dự án về máy mới, chạy `npm install` trong cả 2 thư mục `server/` và `client/` trước.

---

## SƠ ĐỒ TỔNG QUAN THỨ TỰ THỰC HIỆN

```
 ┌─────────────────────────────────────────────────────────────────┐
 │  GĐ 0: Cài Node.js, npm, MongoDB Atlas, VS Code, Git          │
 └─────────────────────────┬───────────────────────────────────────┘
                           ▼
 ┌─────────────────────────────────────────────────────────────────┐
 │  GĐ 1: Thiết kế ERD (6 Collections) + Bản đồ API Endpoints    │
 └─────────────────────────┬───────────────────────────────────────┘
                           ▼
 ┌─────────────────────────────────────────────────────────────────┐
 │  GĐ 2: Tạo server/ + client/ + npm init + cài thư viện + .env │
 └─────────────────────────┬───────────────────────────────────────┘
                           ▼
 ┌─────────────────────── BACKEND ────────────────────────────────┐
 │  GĐ 3: config/db.js → 6 Models (User, Company, Recruiter,     │
 │         Job, Apply, Industry)                                  │
 │  GĐ 4: 3 Middleware (authUser, protectCompany, protectAdmin)   │
 │         + 2 Upload middleware (multer.js, uploadMiddleware.js)  │
 │  GĐ 5: 5 Controllers + 6 Route files                          │
 │  GĐ 6: server.js (gom CORS + static + routes + listen)        │
 │  ⚡ TEST BẰNG POSTMAN TRƯỚC KHI SANG FRONTEND ⚡                │
 └─────────────────────────┬───────────────────────────────────────┘
                           ▼
 ┌─────────────────────── FRONTEND ───────────────────────────────┐
 │  GĐ 7: Vite + Tailwind CSS config + Cấu trúc thư mục         │
 │  GĐ 8: AppContext (global state) + ProtectedRoute + App.jsx    │
 │  GĐ 9: Components chung (Navbar, Footer, Hero, JobCard...)     │
 │  GĐ 10: Luồng Ứng viên (Home, ApplyJob, Applications...)      │
 │  GĐ 11: Luồng Nhà tuyển dụng (Dashboard, AddJob, Manage...)   │
 │  GĐ 12: Luồng Quản trị viên (Stats, Accounts, Industry...)    │
 └─────────────────────────┬───────────────────────────────────────┘
                           ▼
 ┌─────────────────────────────────────────────────────────────────┐
 │  GĐ 13: Kiểm thử chức năng + Phân quyền + Bảo mật            │
 └─────────────────────────┬───────────────────────────────────────┘
                           ▼
 ┌─────────────────────────────────────────────────────────────────┐
 │  GĐ 14: Deploy (MongoDB Atlas + Render + Vercel)               │
 └─────────────────────────────────────────────────────────────────┘
```
