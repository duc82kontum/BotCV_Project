import User from "../models/UserModel.js";
import Resume from "../models/ResumeModel.js";
import Recruiter from "../models/RecruiterModel.js";
import Company from "../models/CompanyModel.js";
import Job from "../models/JobModel.js";
import Apply from "../models/ApplyModel.js";
import Industry from "../models/IndustryModel.js";
import { formatUser, formatCompany, formatApply, formatIndustry } from "../utils/mappers.js";

// 1. LẤY THỐNG KÊ TỔNG QUAN
export const getAdminStats = async (req, res) => {
    try {
        const [userCount, companyCount, jobCount, applyCount] = await Promise.all([
            User.countDocuments({ role: "user" }),
            Recruiter.countDocuments({}),
            Job.countDocuments({}),
            Apply.countDocuments({})
        ]);

        res.json({
            success: true,
            stats: {
                users: userCount,
                companies: companyCount,
                jobs: jobCount,
                applications: applyCount
            }
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// 2. LẤY DANH SÁCH TÀI KHOẢN
export const getAllAccounts = async (req, res) => {
    try {
        const [rawUsers, resumes, rawRecruiters, rawCompanies] = await Promise.all([
            User.find({ role: "user" }).select("-Password").sort({ createdAt: -1 }),
            Resume.find({}),
            Recruiter.find({}).select("-Password").sort({ createdAt: -1 }),
            Company.find({})
        ]);

        const resumeMap = new Map(resumes.map(r => [r.UserID, r]));
        const companyMap = new Map(rawCompanies.map(c => [c.CompanyID, c]));

        const users = rawUsers.map(u => formatUser(u, resumeMap.get(String(u._id))));
        const companies = rawRecruiters.map(r => formatCompany(companyMap.get(r.CompanyID), r));

        res.json({ success: true, users, companies });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// 3. XÓA TÀI KHOẢN
export const deleteAccount = async (req, res) => {
    try {
        const { id, type } = req.body;
        if (type === "user") {
            await Promise.all([
                User.findByIdAndDelete(id),
                Resume.deleteMany({ UserID: String(id) })
            ]);
        } else {
            const rec = await Recruiter.findOneAndDelete({
                $or: [{ _id: id }, { CompanyID: String(id) }]
            });
            const compId = rec?.CompanyID || String(id);
            await Company.deleteMany({
                $or: [{ _id: compId }, { CompanyID: compId }]
            });
        }
        res.json({ success: true, message: "Đã xóa tài khoản thành công" });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// 4. LẤY TOÀN BỘ ĐƠN ỨNG TUYỂN CỦA HỆ THỐNG
export const getAllApplicationsAdmin = async (req, res) => {
    try {
        const rawApps = await Apply.find({}).sort({ createdAt: -1 });
        const userIds = [...new Set(rawApps.map(a => a.UserId).filter(Boolean))];
        const jobIds = [...new Set(rawApps.map(a => a.JobId).filter(Boolean))];
        const companyIds = [...new Set(rawApps.map(a => a.CompanyId).filter(Boolean))];

        const [users, resumes, jobs, companies] = await Promise.all([
            User.find({ _id: { $in: userIds } }).select("-Password"),
            Resume.find({ UserID: { $in: userIds } }),
            Job.find({ _id: { $in: jobIds } }),
            Company.find({ CompanyID: { $in: companyIds } })
        ]);

        const userMap = new Map(users.map(u => [String(u._id), u]));
        const resumeMap = new Map(resumes.map(r => [r.UserID, r]));
        const jobMap = new Map(jobs.map(j => [String(j._id), j]));
        const companyMap = new Map(companies.map(c => [c.CompanyID, c]));

        const applications = rawApps.map(a => {
            const u = userMap.get(a.UserId);
            const r = resumeMap.get(a.UserId);
            const j = jobMap.get(a.JobId);
            const c = companyMap.get(a.CompanyId);
            return formatApply(a, {
                user: u ? formatUser(u, r) : null,
                job: j ? { _id: j._id, title: j.Title } : null,
                company: c ? { _id: c._id, companyName: c.Name, email: c.Email } : null
            });
        });

        res.json({ success: true, applications });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// 5. XÓA ĐƠN ỨNG TUYỂN BẤT KỲ
export const deleteApplicationAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedApply = await Apply.findByIdAndDelete(id);
        if (!deletedApply) {
            return res.json({ success: false, message: "Không tìm thấy hồ sơ!" });
        }
        res.json({ success: true, message: "Admin đã xóa hồ sơ thành công!" });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// 6. LẤY DANH SÁCH NGÀNH NGHỀ
export const getIndustry = async (req, res) => {
    try {
        const industries = await Industry.find().sort({ createdAt: -1 });
        res.json({ success: true, data: industries.map(formatIndustry) });
    } catch (err) {
        res.status(500).json({ success: false, message: "Lỗi server." });
    }
};

// 7. THÊM NGÀNH NGHỀ MỚI
export const addIndustry = async (req, res) => {
    try {
        const { name, description } = req.body;
        const exist = await Industry.findOne({ Name: name });
        if (exist) {
            return res.json({ success: false, message: "Ngành nghề này đã tồn tại!" });
        }
        const newIndustry = new Industry({ Name: name, description });
        await newIndustry.save();
        res.json({ success: true, message: "Thêm ngành nghề thành công!", data: formatIndustry(newIndustry) });
    } catch (err) {
        res.status(500).json({ success: false, message: "Lỗi khi thêm ngành nghề." });
    }
};

// 8. XÓA NGÀNH NGHỀ
export const deleteIndustry = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Industry.findByIdAndDelete(id);
        if (!deleted) return res.json({ success: false, message: "Không tìm thấy ngành nghề." });
        res.json({ success: true, message: "Đã xóa ngành nghề." });
    } catch (err) {
        res.status(500).json({ success: false, message: "Lỗi khi xóa ngành nghề." });
    }
};
