import Job from "../models/JobModel.js";
import User from "../models/UserModel.js";
import Resume from "../models/ResumeModel.js";
import Company from "../models/CompanyModel.js";
import Recruiter from "../models/RecruiterModel.js";
import Industry from "../models/IndustryModel.js";
import { formatJob, formatCompany } from "../utils/mappers.js";

// 1. LẤY DANH SÁCH VIỆC LÀM + TÌM KIẾM & LỌC
export const getJobs = async (req, res) => {
    try {
        const {
            keyword, category, province, type, time, level,
            minSalary, maxSalary, page = 1, limit = 12
        } = req.query;

        const andConditions = [{ Visible: true }];

        if (keyword && keyword.trim()) {
            andConditions.push({
                $or: [
                    { Title: { $regex: keyword.trim(), $options: "i" } },
                    { Description: { $regex: keyword.trim(), $options: "i" } }
                ]
            });
        }

        if (category && category.trim()) {
            andConditions.push({ Category: { $regex: category.trim(), $options: "i" } });
        }

        if (province && province.trim()) {
            const parts = province.split(/[,;\(\)]+/).map(p => p.trim()).filter(Boolean);
            if (parts.length > 0) {
                const locOr = [];
                parts.forEach(part => {
                    const locRegex = { $regex: part, $options: "i" };
                    locOr.push({ Provine: locRegex }, { District: locRegex });
                });
                andConditions.push({ $or: locOr });
            }
        }

        if (type && type.trim()) andConditions.push({ Type: type.trim() });
        if (time && time.trim()) andConditions.push({ Time: time.trim() });
        if (level && level.trim()) andConditions.push({ Level: level.trim() });
        if (minSalary) andConditions.push({ SalaryMin: { $gte: Number(minSalary) } });
        if (maxSalary) andConditions.push({ SalaryMax: { $lte: Number(maxSalary) } });

        const filter = andConditions.length > 1 ? { $and: andConditions } : andConditions[0];

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
        const skip = (pageNum - 1) * limitNum;

        const [total, rawJobs] = await Promise.all([
            Job.countDocuments(filter),
            Job.find(filter).sort({ CreateAt: -1 }).skip(skip).limit(limitNum)
        ]);

        const companyIds = [...new Set(rawJobs.map(j => j.CompanyID).filter(Boolean))];
        const companies = await Company.find({ CompanyID: { $in: companyIds } });
        const companyMap = new Map(companies.map(c => [c.CompanyID, c]));

        const jobs = rawJobs.map(j => formatJob(j, companyMap.get(j.CompanyID) || null));

        res.status(200).json({
            success: true,
            jobs,
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum)
        });
    } catch (error) {
        console.error("Lỗi lấy danh sách job:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// 2. LẤY CHI TIẾT 1 CÔNG VIỆC THEO ID
export const getJobById = async (req, res) => {
    try {
        const rawJob = await Job.findById(req.params.id);
        if (!rawJob) {
            return res.status(404).json({ success: false, message: "Không tìm thấy công việc" });
        }

        const congTy = rawJob.CompanyID
            ? (await Company.findOne({ CompanyID: rawJob.CompanyID }) || await Company.findById(rawJob.CompanyID))
            : null;

        const job = formatJob(rawJob, congTy);
        if (congTy) {
            job.company = formatCompany(congTy);
        }

        res.status(200).json({ success: true, job });
    } catch (error) {
        console.error("Lỗi lấy chi tiết job:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// 3. AI SO KHỚP HỒ SƠ - JOB MATCHING
const DEGREE_LEVELS = ["Trung học", "Phổ thông", "Cử nhân", "Kỹ sư", "Thạc sĩ", "Tiến sĩ"];
const POSITION_LEVELS = ["Thực tập", "Nhân viên", "Trưởng phòng", "Quản lý", "Phó giám đốc", "Giám đốc"];

export const getAIMatchScore = async (req, res) => {
    try {
        const userId = req.user.id;
        const { jobId } = req.body;

        if (!jobId) {
            return res.status(400).json({ success: false, message: "Thiếu jobId" });
        }

        const [user, resume, job] = await Promise.all([
            User.findById(userId).select("-Password"),
            Resume.findOne({ UserID: String(userId) }),
            Job.findById(jobId)
        ]);

        if (!user) return res.status(404).json({ success: false, message: "Không tìm thấy người dùng" });
        if (!job) return res.status(404).json({ success: false, message: "Không tìm thấy công việc" });

        const congTy = job.CompanyID ? await Company.findOne({ CompanyID: job.CompanyID }) : null;

        const matchDetails = {};
        const degreeResult = { category: "Bằng cấp", ...scoreDegree(resume?.Degree, job.Degree) };
        matchDetails.degree = degreeResult;

        const fieldResult = { category: "Lĩnh vực", ...scoreField(resume?.field, job.Category) };
        matchDetails.field = fieldResult;

        const levelResult = { category: "Cấp bậc", ...scoreLevel(resume?.level, job.Level) };
        matchDetails.level = levelResult;

        const locationResult = { category: "Địa điểm", ...scoreLocation(resume?.Address, job.Provine, job.District) };
        matchDetails.location = locationResult;

        const matchScore = degreeResult.score + fieldResult.score + levelResult.score + locationResult.score;

        let recommendation;
        if (matchScore >= 80) recommendation = "Rất phù hợp";
        else if (matchScore >= 60) recommendation = "Phù hợp";
        else if (matchScore >= 40) recommendation = "Có thể phù hợp";
        else recommendation = "Ít phù hợp";

        const suggestions = generateSuggestions(matchDetails, resume);

        res.status(200).json({
            success: true,
            matchScore,
            recommendation,
            matchDetails,
            suggestions,
            jobTitle: job.Title,
            companyName: congTy?.Name || "N/A"
        });
    } catch (error) {
        console.error("Lỗi AI Match:", error);
        res.status(500).json({ success: false, message: "Lỗi phân tích so khớp" });
    }
};

function scoreDegree(userDegree, jobDegree) {
    const MAX = 30;
    if (!jobDegree || jobDegree === "Không yêu cầu") {
        return { score: MAX, max: MAX, reason: "Công việc không yêu cầu bằng cấp cụ thể" };
    }
    if (!userDegree) {
        return { score: 5, max: MAX, reason: "Bạn chưa cập nhật bằng cấp trong hồ sơ" };
    }
    const jobDegreeNorm = jobDegree === "Đại học" ? "Cử nhân" : jobDegree;
    const userIdx = DEGREE_LEVELS.indexOf(userDegree);
    const jobIdx = DEGREE_LEVELS.indexOf(jobDegreeNorm);
    if (userIdx === -1 || jobIdx === -1) {
        return { score: 10, max: MAX, reason: "Không thể so sánh bằng cấp do thiếu dữ liệu" };
    }
    if (userIdx === jobIdx) return { score: MAX, max: MAX, reason: `Bằng cấp hoàn toàn khớp: ${userDegree}` };
    if (userIdx > jobIdx) return { score: 25, max: MAX, reason: `Bằng cấp của bạn (${userDegree}) cao hơn yêu cầu (${jobDegree})` };
    const diff = jobIdx - userIdx;
    return { score: diff === 1 ? 15 : 5, max: MAX, reason: `Yêu cầu ${jobDegree}, bạn có ${userDegree}` };
}

function scoreField(userField, jobCategory) {
    const MAX = 25;
    if (!userField || !jobCategory) {
        return { score: 0, max: MAX, reason: "Thiếu thông tin chuyên ngành hoặc danh mục nghề" };
    }
    const userLower = userField.toLowerCase().trim();
    const jobLower = jobCategory.toLowerCase().trim();
    if (userLower === jobLower) {
        return { score: MAX, max: MAX, reason: `Chuyên ngành hoàn toàn khớp: ${userField}` };
    }
    const userWords = userLower.split(/[\s,&\/\-]+/).filter(w => w.length > 2);
    const jobWords = jobLower.split(/[\s,&\/\-]+/).filter(w => w.length > 2);
    const matchedWords = userWords.filter(uw => jobWords.some(jw => jw.includes(uw) || uw.includes(jw)));
    if (matchedWords.length > 0) {
        const ratio = matchedWords.length / Math.max(userWords.length, jobWords.length);
        return { score: ratio >= 0.5 ? 20 : 15, max: MAX, reason: `Có liên quan: "${matchedWords.join(', ')}" khớp giữa "${userField}" và "${jobCategory}"` };
    }
    return { score: 0, max: MAX, reason: `Chuyên ngành "${userField}" chưa khớp với ngành "${jobCategory}"` };
}

function scoreLevel(userLevel, jobLevel) {
    const MAX = 25;
    if (!jobLevel) return { score: MAX, max: MAX, reason: "Công việc không yêu cầu cấp bậc cụ thể" };
    if (!userLevel) return { score: 5, max: MAX, reason: "Bạn chưa cập nhật cấp bậc mong muốn trong hồ sơ" };
    const userIdx = POSITION_LEVELS.indexOf(userLevel);
    const jobIdx = POSITION_LEVELS.indexOf(jobLevel);
    if (userIdx === -1 || jobIdx === -1) return { score: 10, max: MAX, reason: "Không thể so sánh cấp bậc do thiếu dữ liệu" };
    const diff = Math.abs(userIdx - jobIdx);
    if (diff === 0) return { score: MAX, max: MAX, reason: `Cấp bậc hoàn toàn khớp: ${userLevel}` };
    if (diff === 1) return { score: 18, max: MAX, reason: `Cấp bậc gần khớp: bạn "${userLevel}" - yêu cầu "${jobLevel}"` };
    if (diff === 2) return { score: 10, max: MAX, reason: `Cấp bậc lệch 2 bậc: bạn "${userLevel}" - yêu cầu "${jobLevel}"` };
    return { score: 5, max: MAX, reason: `Cấp bậc lệch nhiều: bạn "${userLevel}" - yêu cầu "${jobLevel}"` };
}

function scoreLocation(userAddress, jobProvince, jobDistrict) {
    const MAX = 20;
    if (!userAddress) return { score: 5, max: MAX, reason: "Bạn chưa cập nhật địa chỉ trong hồ sơ" };
    if (!jobProvince) return { score: MAX, max: MAX, reason: "Công việc không giới hạn địa điểm" };
    const addrLower = userAddress.toLowerCase();
    const provinceLower = jobProvince.toLowerCase();
    if (addrLower.includes(provinceLower) || provinceLower.includes(addrLower.split(',')[0]?.trim())) {
        if (jobDistrict && addrLower.includes(jobDistrict.toLowerCase())) {
            return { score: MAX, max: MAX, reason: `Địa điểm hoàn toàn khớp: ${jobDistrict}, ${jobProvince}` };
        }
        return { score: 16, max: MAX, reason: `Cùng tỉnh/thành: ${jobProvince}` };
    }
    return { score: 5, max: MAX, reason: `Địa chỉ của bạn "${userAddress}" khác với nơi làm việc "${jobProvince}"` };
}

function generateSuggestions(matchDetails, resume) {
    const suggestions = [];
    if (matchDetails.degree.score < matchDetails.degree.max * 0.5) suggestions.push("Cập nhật bằng cấp trong hồ sơ cá nhân để tăng độ khớp");
    if (matchDetails.field.score === 0) suggestions.push("Cập nhật chuyên ngành/lĩnh vực trong hồ sơ để AI phân tích chính xác hơn");
    if (matchDetails.level.score < matchDetails.level.max * 0.5) suggestions.push("Cập nhật cấp bậc mong muốn trong hồ sơ cá nhân");
    if (matchDetails.location.score < matchDetails.location.max * 0.5) suggestions.push("Cập nhật địa chỉ hiện tại trong hồ sơ để so khớp địa điểm");
    if (!resume?.CV) suggestions.push("Tải lên CV trong hồ sơ cá nhân để tăng cơ hội được tuyển");
    return suggestions;
}

// 4. LẤY THÔNG SỐ THỐNG KÊ HỆ THỐNG THẬT
export const getSystemStats = async (req, res) => {
    try {
        const [totalUsers, totalCompanies, totalJobs, totalIndustries, categoryCounts, companies] = await Promise.all([
            User.countDocuments({ role: "user" }),
            Recruiter.countDocuments({}),
            Job.countDocuments({ Visible: { $ne: false } }),
            Industry.countDocuments({}),
            Job.aggregate([
                { $match: { Visible: { $ne: false } } },
                { $group: { _id: "$Category", count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]),
            Company.find({}).limit(10).lean()
        ]);

        const companyIds = companies.map(c => c.CompanyID || String(c._id));
        const jobCountsByCompany = await Job.aggregate([
            { $match: { CompanyID: { $in: companyIds }, Visible: { $ne: false } } },
            { $group: { _id: "$CompanyID", jobCount: { $sum: 1 } } }
        ]);

        const jobCountMap = new Map();
        jobCountsByCompany.forEach(item => jobCountMap.set(String(item._id), item.jobCount));

        const featuredCompanies = companies.map(c => ({
            ...formatCompany(c),
            openJobsCount: jobCountMap.get(String(c.CompanyID || c._id)) || 0
        }));

        res.json({
            success: true,
            stats: {
                candidates: totalUsers,
                companies: totalCompanies,
                jobs: totalJobs,
                industries: totalIndustries,
                categoryCounts,
                featuredCompanies
            }
        });
    } catch (error) {
        console.error("Lỗi getSystemStats:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};
