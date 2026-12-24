import Company from "../models/CompanyModel.js";
import Recruiter from "../models/RecruiterModel.js";
import Job from "../models/JobModel.js";
import { formatCompany, formatJob } from "../utils/mappers.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// 1. Đăng ký tài khoản nhà tuyển dụng (NhaTuyenDung + CongTy)
export const resgisterCompany = async (req, res) => {
    const { fullName, companyName, email, password } = req.body;

    try {
        const normalizedEmail = (email || "").toLowerCase();
        const existingRecruiter = await Recruiter.findOne({ Email: normalizedEmail });
        if (existingRecruiter) {
            return res.status(400).json({ success: false, message: "Email này đã được đăng ký doanh nghiệp" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newCompany = new Company({
            Name: companyName,
            Email: normalizedEmail,
        });
        await newCompany.save();

        const newRecruiterAccount = new Recruiter({
            FullName: fullName,
            Email: normalizedEmail,
            Password: hashedPassword,
            CompanyID: newCompany._id.toString(),
        });
        await newRecruiterAccount.save();

        res.status(201).json({ success: true, message: "Đăng ký tài khoản doanh nghiệp thành công!" });
    } catch (error) {
        console.log("Error Register Company:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 2. Đăng nhập doanh nghiệp
export const loginCompany = async (req, res) => {
    const { email, password } = req.body;

    try {
        const recruiterAccount = await Recruiter.findOne({ Email: (email || "").toLowerCase() });
        if (!recruiterAccount) {
            return res.status(404).json({ success: false, message: "Tài khoản doanh nghiệp không tồn tại" });
        }

        const isMatch = await bcrypt.compare(password, recruiterAccount.Password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Mật khẩu không đúng" });
        }

        const congTyProfile = await Company.findById(recruiterAccount.CompanyID)
            || await Company.findOne({ CompanyID: recruiterAccount.CompanyID });

        const token = jwt.sign(
            { id: recruiterAccount._id, role: "recruiter" },
            process.env.JWT_SECRET || "your_jwt_secret",
            { expiresIn: "30d" }
        );

        res.json({
            success: true,
            token,
            role: "recruiter",
            userData: {
                _id: recruiterAccount._id,
                email: recruiterAccount.Email,
                companyName: congTyProfile?.Name || "",
                fullName: recruiterAccount.FullName,
                profile: congTyProfile ? formatCompany(congTyProfile, recruiterAccount) : null
            }
        });
    } catch (error) {
        console.log("Error Login Company:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. Lấy thông tin Profile
export const getCompanyProfile = async (req, res) => {
    try {
        const recruiterAccount = await Recruiter.findById(req.company._id).select("-Password");
        const congTyProfile = recruiterAccount?.CompanyID
            ? (await Company.findById(recruiterAccount.CompanyID) || await Company.findOne({ CompanyID: recruiterAccount.CompanyID }))
            : null;

        res.json({
            success: true,
            userData: {
                _id: recruiterAccount._id,
                email: recruiterAccount.Email,
                fullName: recruiterAccount.FullName,
                companyName: congTyProfile?.Name || "",
                verified: recruiterAccount.Verified,
                profile: congTyProfile ? formatCompany(congTyProfile, recruiterAccount) : null
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 4. Đăng tin tuyển dụng (TinTuyenDung)
export const postJob = async (req, res) => {
    try {
        const {
            title, description, minSalary, maxSalary, negotiable,
            category, level, type, experiences, time,
            provinceCode, district, slot, degree, deadline
        } = req.body;

        const recruiterAccount = req.company;
        const congTyProfile = recruiterAccount.CompanyID
            ? (await Company.findById(recruiterAccount.CompanyID) || await Company.findOne({ CompanyID: recruiterAccount.CompanyID }))
            : null;

        if (!congTyProfile) {
            return res.status(404).json({ success: false, message: "Không tìm thấy hồ sơ công ty. Vui lòng cập nhật hồ sơ trước khi đăng tin." });
        }

        const newJob = new Job({
            Title: title,
            Description: description,
            Salary: Number(maxSalary || minSalary || 0),
            SalaryMin: Number(minSalary || 0),
            SalaryMax: Number(maxSalary || 0),
            SalaryNegotiable: Boolean(negotiable),
            Category: category,
            Level: level,
            Type: type,
            Experiences: experiences,
            Time: time,
            Provine: provinceCode,
            District: district,
            Slot: Number(slot),
            Degree: degree,
            Deadline: deadline ? new Date(deadline) : null,
            CompanyID: congTyProfile._id.toString(),
            RecruiterAccountID: recruiterAccount._id.toString(),
        });

        await newJob.save();
        res.status(201).json({ success: true, message: "Đăng tin tuyển dụng thành công!" });
    } catch (error) {
        console.error("Lỗi đăng tin:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 5. Lấy danh sách tin tuyển dụng đã đăng của công ty
export const getCompanyPostedJobs = async (req, res) => {
    try {
        const recruiterAccount = req.company;
        const jobs = await Job.find({
            $or: [
                { RecruiterAccountID: recruiterAccount._id.toString() },
                { CompanyID: recruiterAccount.CompanyID },
                { CompanyID: recruiterAccount._id.toString() },
            ]
        }).sort({ CreateAt: -1 });

        res.json({ success: true, jobs: jobs.map((j) => formatJob(j)) });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 6. Thay đổi trạng thái Ẩn/Hiện của tin tuyển dụng
export const changeJobStatus = async (req, res) => {
    try {
        const { id, visible } = req.body;
        await Job.findByIdAndUpdate(id, { Visible: visible });
        res.json({ success: true, message: visible ? "Đã hiện tin tuyển dụng" : "Đã ẩn tin tuyển dụng" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 7. Xóa tin tuyển dụng
export const deleteJobs = async (req, res) => {
    try {
        const { id } = req.params;
        await Job.findByIdAndDelete(id);
        res.json({ success: true, message: "Đã xóa tin tuyển dụng" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 8. Cập nhật profile công ty
export const updateCompanyProfile = async (req, res) => {
    try {
        const recruiterAccount = req.company;
        const { companyName, namemanage, phone, website, address, employees, description } = req.body;
        const imageFile = req.file;

        const updatedRecruiter = await Recruiter.findByIdAndUpdate(
            recruiterAccount._id,
            { ...(namemanage && { FullName: namemanage }) },
            { new: true }
        ).select("-Password");

        const updateData = {
            ...(companyName !== undefined && { Name: companyName }),
            ...(phone !== undefined && { Phone: phone }),
            ...(website !== undefined && { Website: website }),
            ...(address !== undefined && { Address: address }),
            ...(employees !== undefined && { Employees: employees }),
            ...(description !== undefined && { Descriptin: description }),
        };

        if (imageFile) {
            updateData.Logo = `/uploads/${imageFile.filename}`;
            updateData.Image = `/uploads/${imageFile.filename}`;
        }

        let congTy = null;
        if (recruiterAccount.CompanyID) {
            congTy = await Company.findByIdAndUpdate(
                recruiterAccount.CompanyID,
                updateData,
                { new: true }
            );
        }
        if (!congTy) {
            congTy = await Company.create({
                Name: companyName || "Công ty",
                Email: recruiterAccount.Email,
                ...updateData,
            });
            await Recruiter.findByIdAndUpdate(recruiterAccount._id, { CompanyID: congTy._id.toString() });
        }

        res.json({
            success: true,
            message: "Cập nhật hồ sơ thành công!",
            userData: {
                _id: updatedRecruiter._id,
                email: updatedRecruiter.Email,
                fullName: updatedRecruiter.FullName,
                companyName: congTy.Name,
                profile: formatCompany(congTy, updatedRecruiter)
            }
        });
    } catch (error) {
        console.error("Lỗi cập nhật hồ sơ:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 9. Đổi mật khẩu tài khoản Doanh nghiệp
export const changeCompanyPassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        if (!oldPassword || !newPassword) {
            return res.json({ success: false, message: "Vui lòng nhập đầy đủ mật khẩu cũ và mới!" });
        }
        if (newPassword.length < 6) {
            return res.json({ success: false, message: "Mật khẩu mới phải có ít nhất 6 ký tự!" });
        }

        const recruiterAccount = await Recruiter.findById(req.company._id);
        if (!recruiterAccount) {
            return res.status(404).json({ success: false, message: "Tài khoản không tồn tại!" });
        }

        const isMatch = await bcrypt.compare(oldPassword, recruiterAccount.Password);
        if (!isMatch) {
            return res.json({ success: false, message: "Mật khẩu hiện tại không chính xác!" });
        }

        const salt = await bcrypt.genSalt(10);
        recruiterAccount.Password = await bcrypt.hash(newPassword, salt);
        await recruiterAccount.save();

        res.json({ success: true, message: "Đổi mật khẩu thành công!" });
    } catch (error) {
        console.error("Lỗi đổi mật khẩu doanh nghiệp:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 10. Quên mật khẩu Doanh nghiệp
export const forgotCompanyPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.json({ success: false, message: "Vui lòng nhập email công việc!" });
        }

        const recruiterAccount = await Recruiter.findOne({ Email: email.toLowerCase() });
        if (!recruiterAccount) {
            return res.json({ success: false, message: "Email doanh nghiệp này chưa được đăng ký!" });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        recruiterAccount.ResetOtp = otp;
        recruiterAccount.ResetOtpExpire = new Date(Date.now() + 15 * 60 * 1000);
        await recruiterAccount.save();

        res.json({ success: true, message: "Mã OTP đã được tạo (hiệu lực 15 phút)!", otp });
    } catch (error) {
        console.error("Lỗi quên mật khẩu doanh nghiệp:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 11. Đặt lại mật khẩu Doanh nghiệp với mã OTP
export const resetCompanyPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        if (!email || !otp || !newPassword) {
            return res.json({ success: false, message: "Vui lòng điền đầy đủ email, mã OTP và mật khẩu mới!" });
        }
        if (newPassword.length < 6) {
            return res.json({ success: false, message: "Mật khẩu mới phải có ít nhất 6 ký tự!" });
        }

        const recruiterAccount = await Recruiter.findOne({ Email: email.toLowerCase() });
        if (!recruiterAccount) {
            return res.json({ success: false, message: "Không tìm thấy tài khoản doanh nghiệp!" });
        }
        if (!recruiterAccount.ResetOtp || recruiterAccount.ResetOtp !== String(otp).trim()) {
            return res.json({ success: false, message: "Mã OTP không chính xác!" });
        }
        if (!recruiterAccount.ResetOtpExpire || new Date() > new Date(recruiterAccount.ResetOtpExpire)) {
            return res.json({ success: false, message: "Mã OTP đã hết hạn! Vui lòng yêu cầu mã mới." });
        }

        const salt = await bcrypt.genSalt(10);
        recruiterAccount.Password = await bcrypt.hash(newPassword, salt);
        recruiterAccount.ResetOtp = null;
        recruiterAccount.ResetOtpExpire = null;
        await recruiterAccount.save();

        res.json({ success: true, message: "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay." });
    } catch (error) {
        console.error("Lỗi đặt lại mật khẩu doanh nghiệp:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};
