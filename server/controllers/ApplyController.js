import Apply from "../models/ApplyModel.js";
import Job from "../models/JobModel.js";
import User from "../models/UserModel.js";
import Resume from "../models/ResumeModel.js";
import Company from "../models/CompanyModel.js";
import { formatApply, formatJob, formatCompany, formatUser } from "../utils/mappers.js";
import { createAndSendNotification } from "../services/notificationService.js";

// ==========================================
// --- CHỨC NĂNG DÀNH CHO ỨNG VIÊN (USER) ---
// ==========================================

export const applyForJob = async (req, res) => {
    try {
        const { jobId, userCvUrl, companyId } = req.body;
        const userId = String(req.user.id);

        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ success: false, message: "Không tìm thấy công việc này!" });

        const existingApply = await Apply.findOne({ UserId: userId, JobId: String(jobId) });
        if (existingApply) return res.status(400).json({ success: false, message: "Bạn đã ứng tuyển rồi!" });

        const [user, resume] = await Promise.all([
            User.findById(userId),
            Resume.findOne({ UserID: userId })
        ]);

        const finalCompanyId = job.CompanyID || String(companyId || "");

        const newApply = new Apply({
            UserId: userId,
            JobId: String(jobId),
            CompanyId: finalCompanyId,
            Status: "Đang chờ duyệt",
            Date: Date.now(),
            userName: user?.Name || resume?.Name || "",
            userPhone: resume?.Phone || "",
            userAddress: resume?.Address || "",
            userCV: userCvUrl || resume?.CV || "default_cv_path.pdf",
        });

        await newApply.save();

        await createAndSendNotification({
            userId,
            type: "apply",
            title: "Ứng tuyển thành công! 🎉",
            message: `Hồ sơ của bạn đã được nộp thành công cho vị trí "${job.Title}". Vui lòng chờ nhà tuyển dụng phản hồi.`,
            link: "/applications"
        });

        res.status(200).json({ success: true, message: "Ứng tuyển thành công!" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const checkAppliedStatus = async (req, res) => {
    try {
        const { jobId } = req.params;
        const userId = String(req.user.id);
        const application = await Apply.findOne({ UserId: userId, JobId: String(jobId) });
        res.status(200).json({
            success: true,
            applied: !!application,
            application: application ? formatApply(application) : null
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getUserApplications = async (req, res) => {
    try {
        const userId = String(req.user.id);
        const rawApps = await Apply.find({ UserId: userId }).sort({ createdAt: -1 });

        const jobIds = [...new Set(rawApps.map(a => a.JobId).filter(Boolean))];
        const companyIds = [...new Set(rawApps.map(a => a.CompanyId).filter(Boolean))];

        const [jobs, companies] = await Promise.all([
            Job.find({ _id: { $in: jobIds } }),
            Company.find({ CompanyID: { $in: companyIds } })
        ]);

        const jobMap = new Map(jobs.map(j => [String(j._id), j]));
        const companyMap = new Map(companies.map(c => [c.CompanyID, c]));

        const applications = rawApps.map(a => {
            const jobDoc = jobMap.get(a.JobId);
            const compDoc = companyMap.get(a.CompanyId);
            return formatApply(a, {
                job: jobDoc ? formatJob(jobDoc, compDoc) : null,
                company: compDoc ? formatCompany(compDoc) : null
            });
        });

        res.status(200).json({ success: true, applications });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const deleteApplication = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = String(req.user.id);
        const deletedApply = await Apply.findOneAndDelete({ _id: id, UserId: userId });
        if (!deletedApply) return res.status(404).json({ success: false, message: "Không tìm thấy đơn!" });
        res.status(200).json({ success: true, message: "Đã hủy ứng tuyển!" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// --- CHỨC NĂNG DÀNH CHO NHÀ TUYỂN DỤNG ---
// ==========================================

export const getRecruiterApplications = async (req, res) => {
    try {
        const recruiterAccount = req.company;
        const myJobs = await Job.find({
            $or: [
                { RecruiterAccountID: String(recruiterAccount._id) },
                { CompanyID: recruiterAccount.CompanyID },
                { CompanyID: String(recruiterAccount._id) }
            ]
        });

        const myJobIds = myJobs.map(j => String(j._id));
        if (myJobIds.length === 0) {
            return res.status(200).json({ success: true, applications: [] });
        }

        const rawApps = await Apply.find({ JobId: { $in: myJobIds } }).sort({ createdAt: -1 });
        const userIds = [...new Set(rawApps.map(a => a.UserId).filter(Boolean))];

        const [users, resumes] = await Promise.all([
            User.find({ _id: { $in: userIds } }).select("-Password"),
            Resume.find({ UserID: { $in: userIds } })
        ]);

        const userMap = new Map(users.map(u => [String(u._id), u]));
        const resumeMap = new Map(resumes.map(r => [r.UserID, r]));
        const jobMap = new Map(myJobs.map(j => [String(j._id), j]));

        const applications = rawApps.map(a => {
            const uDoc = userMap.get(a.UserId);
            const rDoc = resumeMap.get(a.UserId);
            const jDoc = jobMap.get(a.JobId);
            return formatApply(a, {
                user: uDoc ? formatUser(uDoc, rDoc) : null,
                job: jDoc ? { _id: jDoc._id, title: jDoc.Title } : null
            });
        });

        res.status(200).json({ success: true, applications });
    } catch (error) {
        console.error("Lỗi getRecruiterApplications:", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const application = await Apply.findByIdAndUpdate(
            id,
            { Status: status },
            { new: true }
        );

        if (!application) return res.status(404).json({ success: false, message: "Không tìm thấy hồ sơ!" });

        const job = await Job.findById(application.JobId);
        const jobTitle = job?.Title || "công việc đã ứng tuyển";
        let statusEmoji = "📋";
        if (status.includes("phỏng vấn") || status.includes("Duyệt")) statusEmoji = "🎉";
        else if (status.includes("Từ chối")) statusEmoji = "ℹ️";
        else if (status.includes("Đã xem")) statusEmoji = "👀";

        await createAndSendNotification({
            userId: application.UserId,
            type: "status_update",
            title: `${statusEmoji} Cập nhật trạng thái ứng tuyển`,
            message: `Hồ sơ cho vị trí "${jobTitle}" đã được chuyển sang trạng thái: "${status}".`,
            link: "/applications"
        });

        res.status(200).json({
            success: true,
            message: "Cập nhật thành công!",
            application: formatApply(application)
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
