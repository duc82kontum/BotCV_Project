import mongoose from "mongoose";
import "dotenv/config";

const CLUSTER_URI = "mongodb+srv://admin:admin123@cluster0.khjnbpa.mongodb.net";
const SOURCE_DB = "test";
const TARGET_DB = "botcvdatabase";

async function migrate() {
  const client = await mongoose.connect(CLUSTER_URI);
  const mongoClient = client.connection.getClient();
  const srcDb = mongoClient.db(SOURCE_DB);
  const dstDb = mongoClient.db(TARGET_DB);

  console.log(`📥 Đang đọc dữ liệu từ database "${SOURCE_DB}"...`);

  const [users, jobs, applies, companies, recruiters, industries, notifications] = await Promise.all([
    srcDb.collection("users").find({}).toArray(),
    srcDb.collection("jobs").find({}).toArray(),
    srcDb.collection("applies").find({}).toArray(),
    srcDb.collection("companies").find({}).toArray(),
    srcDb.collection("recruiters").find({}).toArray(),
    srcDb.collection("industries").find({}).toArray(),
    srcDb.collection("notifications").find({}).toArray(),
  ]);

  const userMap = new Map(users.map((u) => [u._id.toString(), u]));
  const recruiterByCompanyId = new Map(
    recruiters.filter((r) => r.companyId).map((r) => [r.companyId.toString(), r])
  );

  const targetCollections = [
    "NguoiTimViec",
    "HoSoXinViec",
    "ViecLamDaLuu",
    "NganhNghe",
    "TinTuyenDung",
    "CongTy",
    "NhaTuyenDung",
    "UngTuyen",
    "ThongBao",
  ];

  for (const colName of targetCollections) {
    const exists = await dstDb.listCollections({ name: colName }).hasNext();
    if (exists) {
      await dstDb.collection(colName).deleteMany({});
    } else {
      await dstDb.createCollection(colName);
    }
  }

  // 1. NguoiTimViec
  const nguoiTimViecDocs = users.map((u) => ({
    _id: u._id,
    UserID: u._id.toString(),
    Email: (u.email || "").toLowerCase(),
    Name: u.name || "",
    Password: u.password || "",
    role: u.role || "user",
    authProvider: u.authProvider || "local",
    googleId: u.googleId || null,
    facebookId: u.facebookId || null,
    image: u.image || "",
    searchHistory: Array.isArray(u.searchHistory) ? u.searchHistory : [],
    resetOtp: u.resetOtp || null,
    resetOtpExpire: u.resetOtpExpire || null,
    createdAt: u.createdAt || new Date(),
    updatedAt: u.updatedAt || new Date(),
  }));
  if (nguoiTimViecDocs.length) {
    await dstDb.collection("NguoiTimViec").insertMany(nguoiTimViecDocs);
  }

  // 2. HoSoXinViec (1..1 với NguoiTimViec)
  const hoSoXinViecDocs = users.map((u) => ({
    _id: new mongoose.Types.ObjectId(),
    ID: u._id.toString(),
    UserID: u._id.toString(),
    Phone: u.phone || "",
    Name: u.name || "",
    Address: u.address || "",
    CV: u.cvUrl || "",
    Degree: u.degree || null,
    field: u.field || null,
    level: u.level || null,
    createdAt: u.createdAt || new Date(),
    updatedAt: u.updatedAt || new Date(),
  }));
  if (hoSoXinViecDocs.length) {
    await dstDb.collection("HoSoXinViec").insertMany(hoSoXinViecDocs);
  }

  // 3. ViecLamDaLuu (tách từ users.savedJobs)
  const viecLamDaLuuDocs = [];
  for (const u of users) {
    if (Array.isArray(u.savedJobs)) {
      for (const jobId of u.savedJobs) {
        const oid = new mongoose.Types.ObjectId();
        viecLamDaLuuDocs.push({
          _id: oid,
          Id: oid.toString(),
          JobId: jobId,
          UserId: u._id,
          createdAt: new Date(),
        });
      }
    }
  }
  if (viecLamDaLuuDocs.length) {
    await dstDb.collection("ViecLamDaLuu").insertMany(viecLamDaLuuDocs);
  }

  // 4. NganhNghe
  const nganhNgheDocs = industries.map((ind) => ({
    _id: ind._id,
    IndustryID: ind._id.toString(),
    Name: ind.name || "",
    description: ind.description || "",
    createdAt: ind.createdAt || new Date(),
    updatedAt: ind.updatedAt || new Date(),
  }));
  if (nganhNgheDocs.length) {
    await dstDb.collection("NganhNghe").insertMany(nganhNgheDocs);
  }

  // 5. CongTy & 6. NhaTuyenDung
  const congTyDocs = [];
  const nhaTuyenDungDocs = [];
  const companyIdToCongTyId = new Map();

  for (const c of companies) {
    const rec = recruiterByCompanyId.get(c._id.toString());
    const congTyId = rec?._id || c._id;
    companyIdToCongTyId.set(c._id.toString(), congTyId.toString());
    if (rec?._id) {
      companyIdToCongTyId.set(rec._id.toString(), congTyId.toString());
    }

    congTyDocs.push({
      _id: congTyId,
      CompanyID: congTyId.toString(),
      Name: rec?.companyName || c.companyName || "",
      Address: rec?.address || "",
      Email: rec?.email || c.email || "",
      Phone: rec?.phone || "",
      Descriptin: rec?.description || "",
      Image: rec?.image || rec?.logo || "",
      Logo: rec?.logo || rec?.image || "",
      Website: rec?.website || "",
      Employees: rec?.employees || "",
      Followers: Array.isArray(rec?.followers) ? rec.followers : [],
      createdAt: rec?.createdAt || c.createdAt || new Date(),
      updatedAt: rec?.updatedAt || c.updatedAt || new Date(),
    });

    nhaTuyenDungDocs.push({
      _id: c._id,
      RecuiterId: c._id.toString(),
      FullName: c.fullName || rec?.namemanage || "",
      Email: (c.email || "").toLowerCase(),
      Password: c.password || "",
      Provine: "",
      Districts: "",
      CompanyID: congTyId.toString(),
      Role: c.role || "recruiter",
      Verified: Boolean(c.verified),
      ResetOtp: c.resetOtp || null,
      ResetOtpExpire: c.resetOtpExpire || null,
      createdAt: c.createdAt || new Date(),
      updatedAt: c.updatedAt || new Date(),
    });
  }

  if (congTyDocs.length) {
    await dstDb.collection("CongTy").insertMany(congTyDocs);
  }
  if (nhaTuyenDungDocs.length) {
    await dstDb.collection("NhaTuyenDung").insertMany(nhaTuyenDungDocs);
  }

  // 7. TinTuyenDung
  const tinTuyenDungDocs = jobs.map((j) => {
    const rawCompId = (j.recruiter || j.company || "").toString();
    const mappedCongTyId = companyIdToCongTyId.get(rawCompId) || rawCompId;
    return {
      _id: j._id,
      JobID: j._id.toString(),
      Title: j.title || "",
      Description: j.description || "",
      Salary: Number(j.salary?.max ?? j.salary?.min ?? 0),
      SalaryMin: Number(j.salary?.min ?? 0),
      SalaryMax: Number(j.salary?.max ?? 0),
      SalaryNegotiable: Boolean(j.salary?.negotiable),
      Category: j.category || "",
      Level: j.level || "Thực tập",
      Type: j.type || "On-site",
      Experiences: j.experiences || "",
      Time: j.time || "Toàn thời gian",
      Provine: j.provinceCode || "",
      District: j.district || "",
      Slot: Number(j.slot ?? 1),
      CreateAt: j.createdAt ? new Date(j.createdAt) : new Date(),
      CompanyID: mappedCongTyId,
      Deadline: j.deadline ? new Date(j.deadline) : null,
      Degree: j.degree || "Không yêu cầu",
      Visible: j.visible !== false,
      RecruiterAccountID: j.company ? j.company.toString() : "",
    };
  });
  if (tinTuyenDungDocs.length) {
    await dstDb.collection("TinTuyenDung").insertMany(tinTuyenDungDocs);
  }

  // 8. UngTuyen
  const ungTuyenDocs = applies.map((a) => {
    const u = userMap.get(a.userId?.toString() || "");
    const rawCompId = (a.companyId || "").toString();
    const mappedCongTyId = companyIdToCongTyId.get(rawCompId) || rawCompId;
    return {
      _id: a._id,
      UserId: (a.userId || "").toString(),
      CompanyId: mappedCongTyId,
      JobId: (a.jobId || "").toString(),
      Status: a.status || "Đang chờ duyệt",
      Date: a.createdAt ? new Date(a.createdAt).getTime() : Date.now(),
      userName: u?.name || "",
      userPhone: u?.phone || "",
      userAddress: u?.address || "",
      userCV: a.userCvUrl || u?.cvUrl || "",
      createdAt: a.createdAt || new Date(),
      updatedAt: a.updatedAt || new Date(),
    };
  });
  if (ungTuyenDocs.length) {
    await dstDb.collection("UngTuyen").insertMany(ungTuyenDocs);
  }

  // 9. ThongBao
  const thongBaoDocs = notifications.map((n) => ({
    _id: n._id,
    userId: n.userId,
    type: n.type || "system",
    title: n.title || "",
    message: n.message || "",
    link: n.link || "/applications",
    isRead: Boolean(n.isRead),
    createdAt: n.createdAt || new Date(),
    updatedAt: n.updatedAt || new Date(),
  }));
  if (thongBaoDocs.length) {
    await dstDb.collection("ThongBao").insertMany(thongBaoDocs);
  }

  console.log(`✅ Đã đồng bộ dữ liệu sang database "${TARGET_DB}":`);
  for (const colName of targetCollections) {
    const count = await dstDb.collection(colName).countDocuments();
    console.log(`   - ${colName}: ${count} bản ghi`);
  }

  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error("❌ Lỗi:", err);
  process.exit(1);
});
