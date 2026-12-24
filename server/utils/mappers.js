export const formatUser = (u, resume = null) => {
  if (!u) return null;
  const obj = u.toObject ? u.toObject() : u;
  const resObj = resume && resume.toObject ? resume.toObject() : resume;
  return {
    _id: obj._id,
    id: obj._id,
    UserID: obj.UserID || String(obj._id),
    name: obj.Name || "",
    email: obj.Email || "",
    phone: resObj?.Phone || "",
    address: resObj?.Address || "",
    cvUrl: resObj?.CV || "",
    degree: resObj?.Degree ?? null,
    field: resObj?.field ?? null,
    level: resObj?.level ?? null,
    image: obj.image || "",
    role: obj.role || "user",
    authProvider: obj.authProvider || "local",
    searchHistory: obj.searchHistory || [],
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
};

export const formatCompany = (congTy, nhaTuyenDung = null) => {
  if (!congTy && !nhaTuyenDung) return null;
  const c = congTy && congTy.toObject ? congTy.toObject() : congTy;
  const r = nhaTuyenDung && nhaTuyenDung.toObject ? nhaTuyenDung.toObject() : nhaTuyenDung;
  return {
    _id: c?._id || r?._id,
    companyId: c?.CompanyID || r?.CompanyID || "",
    companyName: c?.Name || "",
    fullName: r?.FullName || "",
    namemanage: r?.FullName || "",
    email: c?.Email || r?.Email || "",
    phone: c?.Phone || "",
    address: c?.Address || "",
    description: c?.Descriptin || "",
    image: c?.Image || "",
    logo: c?.Logo || c?.Image || "",
    website: c?.Website || "",
    employees: c?.Employees || "",
    followers: c?.Followers || [],
    verified: r?.Verified ?? false,
    createdAt: c?.createdAt || r?.createdAt,
    updatedAt: c?.updatedAt || r?.updatedAt,
  };
};

export const formatJob = (j, congTy = null) => {
  if (!j) return null;
  const obj = j.toObject ? j.toObject() : j;
  const c = congTy && congTy.toObject ? congTy.toObject() : congTy;
  return {
    _id: obj._id,
    JobID: obj.JobID || String(obj._id),
    title: obj.Title || "",
    description: obj.Description || "",
    salary: {
      min: obj.SalaryMin ?? 0,
      max: obj.SalaryMax ?? obj.Salary ?? 0,
      negotiable: Boolean(obj.SalaryNegotiable),
    },
    category: obj.Category || "",
    level: obj.Level || "Thực tập",
    type: obj.Type || "On-site",
    experiences: obj.Experiences || "",
    time: obj.Time || "Toàn thời gian",
    provinceCode: obj.Provine || "",
    district: obj.District || "",
    slot: obj.Slot ?? 1,
    createdAt: obj.CreateAt,
    deadline: obj.Deadline || null,
    degree: obj.Degree || "Không yêu cầu",
    visible: obj.Visible !== false,
    company: obj.RecruiterAccountID || obj.CompanyID || "",
    recruiter: c
      ? {
          _id: c._id,
          companyName: c.Name || "",
          logo: c.Logo || c.Image || "",
          image: c.Image || "",
          email: c.Email || "",
        }
      : null,
  };
};

export const formatIndustry = (ind) => {
  if (!ind) return null;
  const obj = ind.toObject ? ind.toObject() : ind;
  return {
    _id: obj._id,
    IndustryID: obj.IndustryID || String(obj._id),
    name: obj.Name || "",
    description: obj.description || "",
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
};

export const formatApply = (a, { job = null, company = null, user = null } = {}) => {
  if (!a) return null;
  const obj = a.toObject ? a.toObject() : a;
  return {
    _id: obj._id,
    userId: user || obj.UserId,
    jobId: job || obj.JobId,
    companyId: company || obj.CompanyId,
    userCvUrl: obj.userCV || "",
    status: obj.Status || "Đang chờ duyệt",
    createdAt: obj.createdAt || (obj.Date ? new Date(obj.Date) : new Date()),
    userName: obj.userName || "",
    userPhone: obj.userPhone || "",
    userAddress: obj.userAddress || "",
  };
};
