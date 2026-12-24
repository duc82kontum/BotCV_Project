# Giải Thích Cấu Trúc Database & Cách Lấy Dữ Liệu Hiển Thị Lên Giao Diện

---

## 1. Các bảng & trường đang có trong `botcvdatabase` nhưng KHÔNG có trong ảnh thiết kế

Theo **Hình 3-2 (Mô hình dữ liệu: mức luận lý)**, thiết kế ban đầu gồm 8 bảng (`NguoiTimViec`, `HoSoXinViec`, `ViecLamDaLuu`, `NganhNghe`, `TinTuyenDung`, `CongTy`, `NhaTuyenDung`, `UngTuyen`).  
Khi triển khai hệ thống thực tế trong database `botcvdatabase`, dự án có thêm **1 bảng mới** và **các trường bổ sung** ở từng bảng để phục vụ các tính năng đang chạy trên web:

### 1.1. Bảng (Collection) có thêm mới

| Tên bảng trong DB | File Model | Chức năng |
| :--- | :--- | :--- |
| **`ThongBao`** | [NotificationModel.js](server/models/NotificationModel.js) | Lưu trữ và gửi thông báo thời gian thực (qua Socket.IO + icon chuông trên `Navbar`) cho ứng viên khi nộp đơn ứng tuyển hoặc khi nhà tuyển dụng cập nhật trạng thái đơn (`Đang chờ duyệt`, `Đã xem`, `Chờ phỏng vấn`, `Từ chối`). Các trường gồm: `userId`, `type`, `title`, `message`, `link`, `isRead`, `createdAt`, `updatedAt`. |

---

### 1.2. Các trường (Field) có thêm trong từng bảng và chức năng

#### 1) Bảng `NguoiTimViec` ([UserModel.js](server/models/UserModel.js))
*Ảnh chỉ có: `UserID`, `Email`, `Name`, `Password`.*

| Trường thêm | Chức năng trong hệ thống |
| :--- | :--- |
| `role` | Phân quyền người dùng (`"user"` là ứng viên, `"admin"` là quản trị viên). |
| `authProvider`, `googleId`, `facebookId` | Hỗ trợ đăng nhập bằng Google / Facebook OAuth (liên kết tài khoản mạng xã hội và cho phép tài khoản mạng xã hội không bắt buộc có mật khẩu). |
| `image` | Lưu đường dẫn ảnh đại diện (avatar) của ứng viên để hiển thị trên `Navbar` và trang hồ sơ. |
| `resetOtp`, `resetOtpExpire` | Lưu mã OTP 6 chữ số và thời gian hết hạn (15 phút) phục vụ chức năng **Quên mật khẩu & Đặt lại mật khẩu**. |
| `searchHistory` | Lưu tối đa 10 lần tìm kiếm gần đây (`keyword`, `province`, `searchedAt`) cho chức năng **Lưu lịch sử tìm kiếm khi đã đăng nhập** trên trang Cơ hội việc làm. |
| `createdAt`, `updatedAt` | Tự động lưu thời điểm tạo và cập nhật tài khoản (hiển thị trong trang quản lý tài khoản của Admin). |

#### 2) Bảng `HoSoXinViec` ([ResumeModel.js](server/models/ResumeModel.js))
*Ảnh chỉ có: `ID`, `Phone`, `Name`, `Address`, `CV`, `Degree`.*

| Trường thêm | Chức năng trong hệ thống |
| :--- | :--- |
| `UserID` | Khóa ngoại liên kết 1-1 tới `NguoiTimViec._id` để truy vấn nhanh hồ sơ của đúng ứng viên đang đăng nhập. |
| `field` | Lưu chuyên ngành / lĩnh vực của ứng viên (dùng cho **AI So khớp hồ sơ - Job Matching**). |
| `level` | Lưu cấp bậc / kinh nghiệm của ứng viên (dùng cho **AI So khớp hồ sơ - Job Matching**). |
| `createdAt`, `updatedAt` | Tự động lưu thời gian tạo và cập nhật hồ sơ xin việc. |

#### 3) Bảng `ViecLamDaLuu` ([SavedJobModel.js](server/models/SavedJobModel.js))
*Ảnh chỉ có: `Id`, `JobId`, `UserId`.*

| Trường thêm | Chức năng trong hệ thống |
| :--- | :--- |
| `createdAt`, `updatedAt` | Tự động lưu thời điểm ứng viên bấm lưu việc làm để sắp xếp danh sách việc đã lưu mới nhất lên đầu. |

#### 4) Bảng `NganhNghe` ([IndustryModel.js](server/models/IndustryModel.js))
*Ảnh chỉ có: `IndustryID`, `Name`.*

| Trường thêm | Chức năng trong hệ thống |
| :--- | :--- |
| `description` | Lưu mô tả chi tiết cho ngành nghề khi Admin thêm mới ngành nghề. |
| `createdAt`, `updatedAt` | Tự động lưu thời gian tạo/cập nhật ngành nghề để sắp xếp trong danh sách. |

#### 5) Bảng `TinTuyenDung` ([JobModel.js](server/models/JobModel.js))
*Ảnh chỉ có: `JobID`, `Title`, `Description`, `Salary`, `Level`, `Experiences`, `Time`, `Provine`, `District`, `Slot`, `CreateAt`, `CompanyID`, `Deadline`.*

| Trường thêm | Chức năng trong hệ thống |
| :--- | :--- |
| `SalaryMin`, `SalaryMax`, `SalaryNegotiable` | Tách từ mức lương để hỗ trợ bộ lọc tìm kiếm theo khoảng lương (từ... đến...) và hiển thị nhãn `"Thỏa thuận"` trên giao diện. |
| `Category` | Lưu tên ngành nghề của tin tuyển dụng (dùng cho bộ lọc tìm kiếm theo ngành, thống kê số việc làm theo ngành ở trang chủ và AI Job Matching). |
| `Type` | Lưu hình thức làm việc (`On-site`, `Remote`, `Hybrid`) dùng cho bộ lọc tìm kiếm việc làm. |
| `Degree` | Lưu yêu cầu bằng cấp (`Không yêu cầu`, `Trung học`, `Phổ thông`, `Đại học`, `Thạc sĩ`, `Tiến sĩ`) để hiển thị chi tiết công việc và chấm điểm AI Matching. |
| `Visible` | Lưu trạng thái Ẩn/Hiện của tin tuyển dụng (`true`/`false`), giúp nhà tuyển dụng ẩn tin mà không cần xóa dữ liệu. |
| `RecruiterAccountID` | Lưu ID tài khoản đăng nhập `NhaTuyenDung` đã tạo tin, giúp trang quản lý tin đăng và danh sách ứng tuyển lấy đúng các tin của nhà tuyển dụng đó. |

#### 6) Bảng `CongTy` ([CompanyModel.js](server/models/CompanyModel.js))
*Ảnh chỉ có: `CompanyID`, `Name`, `Address`, `Email`, `Phone`, `Descriptin`, `Image`.*

| Trường thêm | Chức năng trong hệ thống |
| :--- | :--- |
| `Logo` | Lưu đường dẫn logo công ty (hiển thị trên `JobCard` và mục `Top Công Ty Nổi Bật` ở trang chủ). |
| `Website` | Lưu website chính thức của doanh nghiệp trong hồ sơ công ty. |
| `Employees` | Lưu quy mô nhân sự của doanh nghiệp (ví dụ: `"100-500 nhân viên"`). |
| `Followers` | Lưu danh sách ID các ứng viên đang theo dõi công ty. |
| `createdAt`, `updatedAt` | Tự động ghi nhận thời gian tạo và cập nhật hồ sơ công ty. |

#### 7) Bảng `NhaTuyenDung` ([RecruiterModel.js](server/models/RecruiterModel.js))
*Ảnh chỉ có: `RecuiterId`, `FullName`, `Email`, `Password`, `Provine`, `Districts`.*

| Trường thêm | Chức năng trong hệ thống |
| :--- | :--- |
| `CompanyID` | Khóa ngoại liên kết 1-1 từ tài khoản đăng nhập `NhaTuyenDung` sang thông tin chi tiết ở bảng `CongTy`. |
| `Role` | Lưu vai trò tài khoản (`"recruiter"`) để phân quyền vào trang quản trị nhà tuyển dụng. |
| `Verified` | Đánh dấu tài khoản doanh nghiệp đã được xác minh hay chưa (`true`/`false`). |
| `ResetOtp`, `ResetOtpExpire` | Lưu mã OTP và thời hạn 15 phút cho chức năng **Quên mật khẩu** của nhà tuyển dụng. |
| `createdAt`, `updatedAt` | Tự động lưu thời gian tạo/cập nhật tài khoản (hiển thị trong trang quản lý của Admin). |

#### 8) Bảng `UngTuyen` ([ApplyModel.js](server/models/ApplyModel.js))
*Ảnh chỉ có: `UserId`, `CompanyId`, `JobId`, `Status`, `Date`, `userName`, `userPhone`, `userAddress`, `userCV`.*

| Trường thêm | Chức năng trong hệ thống |
| :--- | :--- |
| `createdAt`, `updatedAt` | Tự động lưu ngày nộp đơn và ngày cập nhật trạng thái đơn ứng tuyển (phục vụ sắp xếp và hiển thị ngày ứng tuyển). |

---

## 2. Cách lấy một trường trong Database để hiển thị lên giao diện

### 2.1. Quy trình chung (4 bước từ Database → Giao diện)

1. **Model (Backend)**: Khai báo trường đó trong Mongoose Schema (`server/models/*.js`).
2. **Controller & Route (Backend)**: Truy vấn dữ liệu từ MongoDB bằng `.find()` / `.findById()`, chuẩn hóa dữ liệu trả về (qua `server/utils/mappers.js` nếu cần) và gửi JSON qua `res.json(...)`.
3. **Gọi API ở Frontend (React)**: Dùng `axios.get(...)` / `axios.post(...)` gọi API từ Backend (kèm `headers: { token }` nếu API yêu cầu đăng nhập) rồi lưu kết quả vào React State (`useState` hoặc `AppContext`).
4. **Render lên JSX**: Hiển thị giá trị trường đó trong component React bằng cú pháp `{tenBien?.tenTruong}`.

---

### 2.2. Ví dụ cụ thể: Lấy trường `Name` trong `NguoiTimViec` hiển thị ra trang chủ

#### Bước 1: Kiểm tra trường `Name` trong Model (`server/models/UserModel.js`)
Collection `NguoiTimViec` đã định nghĩa trường `Name`:
```js
const userSchema = new mongoose.Schema({
  UserID: { type: String, default: "" },
  Email: { type: String, required: true, unique: true, lowercase: true },
  Name: { type: String, required: true },
  // ...
});
const User = mongoose.models.User || mongoose.model("User", userSchema, "NguoiTimViec");
```

#### Bước 2: Lấy từ Database và trả về qua API (`server/controllers/UserController.js` & `server/utils/mappers.js`)
Khi client gọi `GET /api/user/get-profile` (đã đăng nhập, có middleware `authUser` giải mã `req.user.id`):

- Trong `UserController.js`:
```js
export const getProfileUser = async (req, res) => {
    try {
        const userId = req.user.id || req.user;
        const [user, resume] = await Promise.all([
            User.findById(userId).select("-Password"),
            Resume.findOne({ UserID: String(userId) })
        ]);
        res.json({ success: true, userData: formatUser(user, resume) });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
```
- Trong `server/utils/mappers.js`, hàm `formatUser` lấy `obj.Name` từ MongoDB gán vào thuộc tính `name` trong JSON trả về:
```js
export const formatUser = (u, resume = null) => {
  if (!u) return null;
  const obj = u.toObject ? u.toObject() : u;
  return {
    _id: obj._id,
    UserID: obj.UserID || String(obj._id),
    name: obj.Name || "",   // <-- Trường Name trong NguoiTimViec
    email: obj.Email || "",
    // ...
  };
};
```

#### Bước 3: Gọi API và lưu vào State dùng chung (`client/src/context/AppContext.jsx`)
Trong `AppContext.jsx`, hàm `loadUserProfileData` gọi `/api/user/get-profile` ngay khi người dùng đăng nhập hoặc tải lại trang, rồi lưu vào `userData`:
```jsx
const loadUserProfileData = async () => {
    if (!token || !role) return;
    const endpoint = (role === 'admin' || role === 'user')
        ? '/api/user/get-profile'
        : '/api/company/profile';

    const { data } = await axios.get(backendUrl + endpoint, {
        headers: { token }
    });

    if (data.success) {
        setUserData(data.user || data.userData);
    }
};
```

#### Bước 4: Hiển thị lên giao diện trang chủ

- **Cách hiện có trên `Navbar` (`client/src/components/Navbar.jsx`)**:  
  `Navbar` lấy `userData` từ `AppContext` và hiển thị tên người dùng ở góc trên bên phải của trang chủ:
  ```jsx
  const { userData, role } = useContext(AppContext);
  // ...
  <p className='text-xs font-bold text-gray-700 truncate max-w-[100px]'>
    {userData.fullName || userData.name || (role === 'admin' ? 'Admin' : t.nav.account)}
  </p>
  ```

- **Nếu muốn hiển thị trực tiếp bên trong nội dung trang chủ (`client/src/pages/Home.jsx`)**:  
  1. Lấy thêm `userData` từ `AppContext`:
     ```jsx
     const { backendUrl, t, userData } = useContext(AppContext);
     ```
  2. Render `userData.name` ở vị trí mong muốn trong `return (...)` của `Home.jsx`:
     ```jsx
     {userData?.name && (
       <p className="text-lg font-bold text-blue-600 mb-4">
         Xin chào, {userData.name}!
       </p>
     )}
     ```

---

### 2.3. Tóm tắt nhanh khi muốn thêm & hiển thị một trường bất kỳ mới

Giả sử bạn muốn hiển thị thêm trường `Phone` từ `HoSoXinViec` hoặc `Slot` từ `TinTuyenDung`:
1. Kiểm tra trường đó đã có trong `server/models/...` chưa.
2. Kiểm tra `server/utils/mappers.js` và controller tương ứng đã map và trả trường đó trong JSON chưa.
3. Trên file `.jsx` ở `client/src/`, gọi API (hoặc lấy từ `AppContext`) và in ra bằng `{item.tenTruong}`.
