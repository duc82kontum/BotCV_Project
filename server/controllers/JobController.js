import Job from "../models/JobModel.js";
import User from "../models/UserModel.js";
import Company from "../models/CompanyModel.js";
import Recruiter from "../models/RecruiterModel.js";
import Industry from "../models/IndustryModel.js";

// =============================================
// 1. LẤY DANH SÁCH VIỆC LÀM + TÌM KIẾM & LỌC
// =============================================
// @route   GET /api/jobs/all?keyword=...&category=...&province=...&type=...&time=...&level=...&minSalary=...&maxSalary=...&page=1&limit=12
export const getJobs = async (req, res) => {
    try {
        const {
            keyword, category, province, type, time, level,
            minSalary, maxSalary, page = 1, limit = 12
        } = req.query;

        // Xây dựng bộ lọc động với $and để không bị ghi đè $or
        const andConditions = [{ visible: true }];

        // Tìm kiếm theo từ khóa (trong tiêu đề và mô tả)
        if (keyword && keyword.trim()) {
            andConditions.push({
                $or: [
                    { title: { $regex: keyword.trim(), $options: 'i' } },
                    { description: { $regex: keyword.trim(), $options: 'i' } }
                ]
            });
        }

        // Lọc theo ngành nghề
        if (category && category.trim()) {
            andConditions.push({ category: { $regex: category.trim(), $options: 'i' } });
        }

        // Lọc theo tỉnh/thành phố và quận/huyện
        if (province && province.trim()) {
            const parts = province.split(/[,;\(\)]+/).map(p => p.trim()).filter(Boolean);
            if (parts.length > 0) {
                const locOr = [];
                parts.forEach(part => {
                    const locRegex = { $regex: part, $options: 'i' };
                    locOr.push({ provinceCode: locRegex }, { district: locRegex });
                });
                andConditions.push({ $or: locOr });
            }
        }

        // Lọc theo hình thức làm việc (On-site / Remote / Hybrid)
        if (type && type.trim()) {
            andConditions.push({ type: type.trim() });
        }

        // Lọc theo thời gian (Toàn thời gian / Bán thời gian / ...)
        if (time && time.trim()) {
            andConditions.push({ time: time.trim() });
        }

        // Lọc theo cấp bậc
        if (level && level.trim()) {
            andConditions.push({ level: level.trim() });
        }

        // Lọc theo khoảng lương
        if (minSalary) {
            andConditions.push({ 'salary.min': { $gte: Number(minSalary) } });
        }
        if (maxSalary) {
            andConditions.push({ 'salary.max': { $lte: Number(maxSalary) } });
        }

        const filter = andConditions.length > 1 ? { $and: andConditions } : andConditions[0];

        // Phân trang
        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
        const skip = (pageNum - 1) * limitNum;

        // Thực hiện truy vấn song song: đếm tổng + lấy dữ liệu
        const [total, jobs] = await Promise.all([
            Job.countDocuments(filter),
            Job.find(filter)
                .populate("recruiter", "companyName logo")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
        ]);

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

// =============================================
// 2. LẤY CHI TIẾT 1 CÔNG VIỆC THEO ID
// =============================================
// @route   GET /api/jobs/:id
export const getJobById = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id)
            .populate("recruiter", "companyName logo email")
            .populate("company");

        if (!job) {
            return res.status(404).json({ success: false, message: "Không tìm thấy công việc" });
        }
        res.status(200).json({ success: true, job });
    } catch (error) {
        console.error("Lỗi lấy chi tiết job:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// =============================================
// 3. AI SO KHỚP HỒ SƠ - JOB MATCHING
// =============================================
// @route   POST /api/jobs/ai-match  (cần đăng nhập)
// @desc    So sánh hồ sơ ứng viên với yêu cầu công việc, tính điểm phù hợp

// Thang bậc dùng để so sánh
const DEGREE_LEVELS = ["Trung học", "Phổ thông", "Cử nhân", "Kỹ sư", "Thạc sĩ", "Tiến sĩ"];
const POSITION_LEVELS = ["Thực tập", "Nhân viên", "Trưởng phòng", "Quản lý", "Phó giám đốc", "Giám đốc"];

export const getAIMatchScore = async (req, res) => {
    try {
        const userId = req.user.id;
        const { jobId } = req.body;

        if (!jobId) {
            return res.status(400).json({ success: false, message: "Thiếu jobId" });
        }

        // Lấy dữ liệu song song
        const [user, job] = await Promise.all([
            User.findById(userId).select("-password"),
            Job.findById(jobId).populate("recruiter", "companyName")
        ]);

        if (!user) return res.status(404).json({ success: false, message: "Không tìm thấy người dùng" });
        if (!job)  return res.status(404).json({ success: false, message: "Không tìm thấy công việc" });

        // ==========================================
        // THUẬT TOÁN CHẤM ĐIỂM SO KHỚP (100 điểm)
        // ==========================================
        const matchDetails = {};

        // --- (A) BẰNG CẤP / HỌC VẤN: 30 điểm ---
        const degreeResult = { category: "Bằng cấp", ...scoreDegree(user.degree, job.degree) };
        matchDetails.degree = degreeResult;

        // --- (B) NGÀNH NGHỀ / LĨNH VỰC: 25 điểm ---
        const fieldResult = { category: "Lĩnh vực", ...scoreField(user.field, job.category) };
        matchDetails.field = fieldResult;

        // --- (C) CẤP BẬC / VỊ TRÍ: 25 điểm ---
        const levelResult = { category: "Cấp bậc", ...scoreLevel(user.level, job.level) };
        matchDetails.level = levelResult;

        // --- (D) ĐỊA ĐIỂM: 20 điểm ---
        const locationResult = { category: "Địa điểm", ...scoreLocation(user.address, job.provinceCode, job.district) };
        matchDetails.location = locationResult;

        // Tổng điểm
        const matchScore = degreeResult.score + fieldResult.score + levelResult.score + locationResult.score;

        // Nhận xét tổng hợp
        let recommendation;
        if (matchScore >= 80) recommendation = "Rất phù hợp";
        else if (matchScore >= 60) recommendation = "Phù hợp";
        else if (matchScore >= 40) recommendation = "Có thể phù hợp";
        else recommendation = "Ít phù hợp";

        // Gợi ý cải thiện
        const suggestions = generateSuggestions(matchDetails, user, job);

        res.status(200).json({
            success: true,
            matchScore,
            recommendation,
            matchDetails,
            suggestions,
            jobTitle: job.title,
            companyName: job.recruiter?.companyName || "N/A"
        });

    } catch (error) {
        console.error("Lỗi AI Match:", error);
        res.status(500).json({ success: false, message: "Lỗi phân tích so khớp" });
    }
};

// =============================================
// CÁC HÀM TÍNH ĐIỂM CHI TIẾT
// =============================================

function scoreDegree(userDegree, jobDegree) {
    const MAX = 30;

    // Job không yêu cầu bằng cấp → full điểm
    if (!jobDegree || jobDegree === "Không yêu cầu") {
        return { score: MAX, max: MAX, reason: "Công việc không yêu cầu bằng cấp cụ thể" };
    }

    // User chưa cập nhật bằng cấp
    if (!userDegree) {
        return { score: 5, max: MAX, reason: "Bạn chưa cập nhật bằng cấp trong hồ sơ" };
    }

    // Map job degree sang user degree format (job dùng "Đại học" = user dùng "Cử nhân")
    const jobDegreeNorm = normalizeDegree(jobDegree);
    const userIdx = DEGREE_LEVELS.indexOf(userDegree);
    const jobIdx = DEGREE_LEVELS.indexOf(jobDegreeNorm);

    if (userIdx === -1 || jobIdx === -1) {
        return { score: 10, max: MAX, reason: "Không thể so sánh bằng cấp do thiếu dữ liệu" };
    }

    if (userIdx === jobIdx) {
        return { score: MAX, max: MAX, reason: `Bằng cấp hoàn toàn khớp: ${userDegree}` };
    }

    if (userIdx > jobIdx) {
        return { score: 25, max: MAX, reason: `Bằng cấp của bạn (${userDegree}) cao hơn yêu cầu (${jobDegree})` };
    }

    // User thấp hơn yêu cầu
    const diff = jobIdx - userIdx;
    const score = diff === 1 ? 15 : 5;
    return { score, max: MAX, reason: `Yêu cầu ${jobDegree}, bạn có ${userDegree}` };
}

function normalizeDegree(degree) {
    const map = { "Đại học": "Cử nhân" };
    return map[degree] || degree;
}

function scoreField(userField, jobCategory) {
    const MAX = 25;

    if (!userField || !jobCategory) {
        return { score: 0, max: MAX, reason: "Thiếu thông tin chuyên ngành hoặc danh mục nghề" };
    }

    const userLower = userField.toLowerCase().trim();
    const jobLower = jobCategory.toLowerCase().trim();

    // Trùng khớp hoàn toàn
    if (userLower === jobLower) {
        return { score: MAX, max: MAX, reason: `Chuyên ngành hoàn toàn khớp: ${userField}` };
    }

    // Trùng khớp một phần (keyword matching)
    const userWords = userLower.split(/[\s,&\/\-]+/).filter(w => w.length > 2);
    const jobWords = jobLower.split(/[\s,&\/\-]+/).filter(w => w.length > 2);

    const matchedWords = userWords.filter(uw =>
        jobWords.some(jw => jw.includes(uw) || uw.includes(jw))
    );

    if (matchedWords.length > 0) {
        const ratio = matchedWords.length / Math.max(userWords.length, jobWords.length);
        const score = ratio >= 0.5 ? 20 : 15;
        return { score, max: MAX, reason: `Có liên quan: "${matchedWords.join(', ')}" khớp giữa "${userField}" và "${jobCategory}"` };
    }

    return { score: 0, max: MAX, reason: `Chuyên ngành "${userField}" chưa khớp với ngành "${jobCategory}"` };
}

function scoreLevel(userLevel, jobLevel) {
    const MAX = 25;

    if (!jobLevel) {
        return { score: MAX, max: MAX, reason: "Công việc không yêu cầu cấp bậc cụ thể" };
    }

    if (!userLevel) {
        return { score: 5, max: MAX, reason: "Bạn chưa cập nhật cấp bậc mong muốn trong hồ sơ" };
    }

    const userIdx = POSITION_LEVELS.indexOf(userLevel);
    const jobIdx = POSITION_LEVELS.indexOf(jobLevel);

    if (userIdx === -1 || jobIdx === -1) {
        return { score: 10, max: MAX, reason: "Không thể so sánh cấp bậc do thiếu dữ liệu" };
    }

    const diff = Math.abs(userIdx - jobIdx);

    if (diff === 0) {
        return { score: MAX, max: MAX, reason: `Cấp bậc hoàn toàn khớp: ${userLevel}` };
    }

    if (diff === 1) {
        return { score: 18, max: MAX, reason: `Cấp bậc gần khớp: bạn "${userLevel}" - yêu cầu "${jobLevel}"` };
    }

    if (diff === 2) {
        return { score: 10, max: MAX, reason: `Cấp bậc lệch 2 bậc: bạn "${userLevel}" - yêu cầu "${jobLevel}"` };
    }

    return { score: 5, max: MAX, reason: `Cấp bậc lệch nhiều: bạn "${userLevel}" - yêu cầu "${jobLevel}"` };
}

function scoreLocation(userAddress, jobProvince, jobDistrict) {
    const MAX = 20;

    if (!userAddress) {
        return { score: 5, max: MAX, reason: "Bạn chưa cập nhật địa chỉ trong hồ sơ" };
    }

    if (!jobProvince) {
        return { score: MAX, max: MAX, reason: "Công việc không giới hạn địa điểm" };
    }

    const addrLower = userAddress.toLowerCase();
    const provinceLower = jobProvince.toLowerCase();

    // Khớp tỉnh/thành phố
    if (addrLower.includes(provinceLower) || provinceLower.includes(addrLower.split(',')[0]?.trim())) {
        // Kiểm tra cả quận/huyện nếu có
        if (jobDistrict && addrLower.includes(jobDistrict.toLowerCase())) {
            return { score: MAX, max: MAX, reason: `Địa điểm hoàn toàn khớp: ${jobDistrict}, ${jobProvince}` };
        }
        return { score: 16, max: MAX, reason: `Cùng tỉnh/thành: ${jobProvince}` };
    }

    return { score: 5, max: MAX, reason: `Địa chỉ của bạn "${userAddress}" khác với nơi làm việc "${jobProvince}"` };
}

function generateSuggestions(matchDetails, user, job) {
    const suggestions = [];

    if (matchDetails.degree.score < matchDetails.degree.max * 0.5) {
        suggestions.push("Cập nhật bằng cấp trong hồ sơ cá nhân để tăng độ khớp");
    }
    if (matchDetails.field.score === 0) {
        suggestions.push("Cập nhật chuyên ngành/lĩnh vực trong hồ sơ để AI phân tích chính xác hơn");
    }
    if (matchDetails.level.score < matchDetails.level.max * 0.5) {
        suggestions.push("Cập nhật cấp bậc mong muốn trong hồ sơ cá nhân");
    }
    if (matchDetails.location.score < matchDetails.location.max * 0.5) {
        suggestions.push("Cập nhật địa chỉ hiện tại trong hồ sơ để so khớp địa điểm");
    }
    if (!user.cvUrl) {
        suggestions.push("Tải lên CV trong hồ sơ cá nhân để tăng cơ hội được tuyển");
    }

    return suggestions;
}

// =============================================
// 4. LẤY THÔNG SỐ THỐNG KÊ HỆ THỐNG THẬT (SYSTEM STATS)
// =============================================
// @route   GET /api/jobs/stats
export const getSystemStats = async (req, res) => {
    try {
        const [totalUsers, totalCompanies, totalJobs, totalIndustries, categoryCounts, recruiters] = await Promise.all([
            User.countDocuments({ role: 'user' }),
            Company.countDocuments({}),
            Job.countDocuments({ visible: { $ne: false } }),
            Industry.countDocuments({}),
            Job.aggregate([
                { $match: { visible: { $ne: false } } },
                { $group: { _id: '$category', count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]),
            Recruiter.find({}).limit(10).lean()
        ]);

        // Đếm số lượng việc làm của từng công ty
        const recruiterIds = recruiters.map(r => r._id);
        const jobCountsByRecruiter = await Job.aggregate([
            { $match: { recruiter: { $in: recruiterIds }, visible: { $ne: false } } },
            { $group: { _id: '$recruiter', jobCount: { $sum: 1 } } }
        ]);

        const jobCountMap = new Map();
        jobCountsByRecruiter.forEach(item => {
            jobCountMap.set(String(item._id), item.jobCount);
        });

        const featuredCompanies = recruiters.map(r => ({
            ...r,
            openJobsCount: jobCountMap.get(String(r._id)) || 0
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
