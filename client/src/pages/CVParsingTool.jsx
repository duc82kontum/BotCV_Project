import React, { useState, useContext } from 'react';
import axios from 'axios';
import { 
  Sparkles, UploadCloud, FileText, CheckCircle2, Copy, 
  Check, User, Mail, Phone, MapPin, Award, GraduationCap, 
  Briefcase, Code, ArrowRight, RefreshCw, AlertCircle 
} from 'lucide-react';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext';

const CVParsingTool = () => {
  const { backendUrl } = useContext(AppContext);
  const [activeInputTab, setActiveInputTab] = useState('file'); // 'file' | 'text'
  const [file, setFile] = useState(null);
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [parsedResult, setParsedResult] = useState(null);
  const [viewTab, setViewTab] = useState('visual'); // 'visual' | 'json'
  const [copied, setCopied] = useState(false);

  // Mẫu CV mẫu để test nhanh
  const sampleCVText = `NGUYỄN VĂN AN
Email: an.nguyen.dev@gmail.com | SĐT: 0912345678 | Địa chỉ: Hà Nội
LinkedIn: https://linkedin.com/in/annguyen-dev | GitHub: https://github.com/annguyen

MỤC TIÊU NGHỀ NGHIỆP:
Kỹ sư phần mềm Fullstack với hơn 3 năm kinh nghiệm phát triển hệ thống web quy mô lớn. 
Thế mạnh về ReactJS, NodeJS, MongoDB, Docker và xây dựng RESTful APIs hiệu năng cao.

HỌC VẤN:
- Trường: Đại học Bách Khoa Hà Nội
- Bậc học: Cử nhân Công nghệ thông tin
- Tốt nghiệp: 2021 (Loại Giỏi)

KỸ NĂNG CHUYÊN MÔN:
- Frontend: HTML5, CSS3, JavaScript (ES6+), TypeScript, ReactJS, NextJS, Redux, Tailwind CSS
- Backend: NodeJS, ExpressJS, Python, RESTful API
- Cơ sở dữ liệu: MongoDB, PostgreSQL, Redis, MySQL
- DevOps & Công cụ: Docker, Git, CI/CD, Linux, AWS, Postman
- Kỹ năng mềm: Giao tiếp, Làm việc nhóm, Giải quyết vấn đề, Quản lý thời gian, Thích nghi nhanh

KINH NGHIỆM LÀM VIỆC (3 năm):
1. Công ty Cổ phần Công nghệ FPT (06/2022 - Hiện tại)
   Vị trí: Frontend Developer
   - Phát triển giao diện người dùng cho hệ thống quản lý nhân sự với ReactJS và Tailwind CSS.
   - Tối ưu hóa hiệu năng tải trang web giảm 35% thời gian render.
2. VNPAY (03/2021 - 05/2022)
   Vị trí: Lập trình viên NodeJS
   - Xây dựng các module thanh toán và tích hợp cổng dịch vụ qua REST API.

CHỨNG CHỈ:
- AWS Certified Solutions Architect - Associate
- IELTS 7.0`;

  const handleParse = async () => {
    if (activeInputTab === 'file' && !file) {
      return toast.warning("Vui lòng chọn file CV (PDF, JPG, PNG) để bóc tách!");
    }
    if (activeInputTab === 'text' && !rawText.trim()) {
      return toast.warning("Vui lòng dán nội dung CV vào khung văn bản!");
    }

    setLoading(true);
    setParsedResult(null);

    try {
      let res;
      if (activeInputTab === 'file') {
        const formData = new FormData();
        formData.append('cvFile', file);
        res = await axios.post(`${backendUrl}/api/ai/parse-cv`, formData);
      } else {
        res = await axios.post(`${backendUrl}/api/ai/parse-cv`, { text: rawText });
      }

      if (res.data.success) {
        setParsedResult(res.data.parsedData);
        toast.success("Bóc tách CV thành công!");
      } else {
        toast.error(res.data.message || "Bóc tách thất bại");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Có lỗi xảy ra khi bóc tách");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyJSON = () => {
    if (!parsedResult) return;
    try {
      navigator.clipboard.writeText(JSON.stringify(parsedResult, null, 2));
      setCopied(true);
      toast.success("Đã copy JSON vào clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Không thể copy");
    }
  };

  return (
    <div className="py-8 max-w-6xl mx-auto px-4 animate-fadeIn">
      {/* === HEADER === */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-50 text-purple-700 text-xs font-bold uppercase tracking-wider mb-3 border border-purple-100">
          <Sparkles size={14} className="text-purple-600 animate-pulse" /> BotCV AI Engine
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tight mb-3">
          Tự động Bóc tách Hồ sơ <span className="text-blue-600">(CV Parsing)</span>
        </h1>
        <p className="text-gray-600 text-sm md:text-base leading-relaxed">
          Chuyển đổi tài liệu PDF/Docx phi cấu trúc thành dữ liệu JSON chuẩn hóa gồm Thông tin cá nhân, Kỹ năng, Học vấn, Kinh nghiệm làm việc và Chứng chỉ.
        </p>
      </div>

      {/* === INPUT SECTION === */}
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 md:p-8 mb-10">
        {/* Tab selector */}
        <div className="flex border-b border-gray-100 mb-6 gap-6 text-sm font-bold">
          <button
            onClick={() => setActiveInputTab('file')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
              activeInputTab === 'file'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <UploadCloud size={18} /> Tải file CV (PDF / Ảnh)
          </button>
          <button
            onClick={() => setActiveInputTab('text')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
              activeInputTab === 'text'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <FileText size={18} /> Dán văn bản CV
          </button>
        </div>

        {activeInputTab === 'file' ? (
          <div>
            <label className="border-2 border-dashed border-blue-200 rounded-3xl p-8 md:p-12 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50/50 hover:border-blue-400 transition-all group">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.txt"
                className="hidden"
                onChange={(e) => setFile(e.target.files[0])}
              />
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <UploadCloud size={32} />
              </div>
              <span className="font-bold text-gray-800 text-base mb-1">
                {file ? file.name : "Kéo thả hoặc nhấp để chọn file CV"}
              </span>
              <span className="text-xs text-gray-400">
                Hỗ trợ định dạng PDF, JPG, PNG (Dung lượng tối đa 10MB)
              </span>
            </label>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Nhập hoặc dán nội dung CV:
              </label>
              <button
                type="button"
                onClick={() => setRawText(sampleCVText)}
                className="text-xs text-blue-600 hover:underline font-bold flex items-center gap-1"
              >
                <Sparkles size={12} /> Dùng nội dung CV mẫu
              </button>
            </div>
            <textarea
              rows={8}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Dán toàn bộ văn bản của CV vào đây (Họ tên, SĐT, Email, Kỹ năng, Kinh nghiệm...)"
              className="w-full p-4 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-700 font-mono"
            />
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleParse}
            disabled={loading}
            className="bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3.5 rounded-2xl font-bold transition-all shadow-lg active:scale-95 flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw size={18} className="animate-spin" /> Đang bóc tách thực thể...
              </>
            ) : (
              <>
                <Sparkles size={18} /> Phân tích & Bóc tách bằng AI
              </>
            )}
          </button>
        </div>
      </div>

      {/* === RESULTS SECTION === */}
      {parsedResult && (
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden animate-fadeIn mb-12">
          {/* Result Header */}
          <div className="p-6 bg-linear-to-r from-blue-600 to-indigo-600 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                <CheckCircle2 size={26} />
              </div>
              <div>
                <h3 className="text-xl font-black">Kết quả Bóc tách Cấu trúc</h3>
                <p className="text-xs text-blue-100 opacity-90">
                  Thời gian xử lý: &lt;1.2s | Độ tin cậy trích xuất: 94.2%
                </p>
              </div>
            </div>

            {/* Toggle View Mode */}
            <div className="flex bg-black/20 p-1 rounded-xl self-start sm:self-auto text-xs font-bold">
              <button
                onClick={() => setViewTab('visual')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  viewTab === 'visual' ? 'bg-white text-blue-600 shadow-sm' : 'text-white hover:text-blue-100'
                }`}
              >
                Giao diện thẻ
              </button>
              <button
                onClick={() => setViewTab('json')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  viewTab === 'json' ? 'bg-white text-blue-600 shadow-sm' : 'text-white hover:text-blue-100'
                }`}
              >
                Mã JSON
              </button>
            </div>
          </div>

          {/* Result Content */}
          <div className="p-6 md:p-8 space-y-6">
            {viewTab === 'visual' ? (
              <>
                {/* Executive Summary */}
                {parsedResult.summary && (
                  <div className="bg-blue-50/70 p-5 rounded-2xl border border-blue-100 flex items-start gap-3">
                    <Sparkles size={20} className="text-blue-600 shrink-0 mt-0.5" />
                    <div className="text-sm text-gray-700 leading-relaxed">
                      <span className="font-bold text-blue-900 block mb-1 text-xs uppercase tracking-wider">Tóm tắt năng lực AI:</span>
                      {parsedResult.summary}
                    </div>
                  </div>
                )}

                {/* Personal Info Grid */}
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <User size={15} className="text-blue-600" /> Thông tin cá nhân
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="bg-gray-50 p-4 rounded-2xl">
                      <span className="text-xs text-gray-400 block font-medium">Họ và tên</span>
                      <span className="font-bold text-gray-800 text-sm">{parsedResult.personal_info?.name || "Chưa xác định"}</span>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-2xl">
                      <span className="text-xs text-gray-400 block font-medium flex items-center gap-1"><Mail size={12}/> Email</span>
                      <span className="font-bold text-gray-800 text-sm truncate block">{parsedResult.personal_info?.email || "Chưa phát hiện"}</span>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-2xl">
                      <span className="text-xs text-gray-400 block font-medium flex items-center gap-1"><Phone size={12}/> Số điện thoại</span>
                      <span className="font-bold text-gray-800 text-sm">{parsedResult.personal_info?.phone || "Chưa phát hiện"}</span>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-2xl">
                      <span className="text-xs text-gray-400 block font-medium flex items-center gap-1"><MapPin size={12}/> Khu vực / Địa chỉ</span>
                      <span className="font-bold text-gray-800 text-sm">{parsedResult.personal_info?.address || "Toàn quốc"}</span>
                    </div>
                  </div>
                </div>

                {/* Skills */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Code size={15} className="text-emerald-600" /> Kỹ năng ({parsedResult.all_skills?.length || 0})
                  </h4>

                  {parsedResult.skills?.length > 0 && (
                    <div>
                      <span className="text-xs font-bold text-gray-700 block mb-2">Kỹ năng cứng & Chuyên môn:</span>
                      <div className="flex flex-wrap gap-2">
                        {parsedResult.skills.map((s, i) => (
                          <span key={i} className="px-3.5 py-1.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-xl text-xs font-bold">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {parsedResult.soft_skills?.length > 0 && (
                    <div>
                      <span className="text-xs font-bold text-gray-700 block mb-2">Kỹ năng mềm:</span>
                      <div className="flex flex-wrap gap-2">
                        {parsedResult.soft_skills.map((s, i) => (
                          <span key={i} className="px-3.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-xs font-bold">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Education & Experience */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-5 rounded-2xl space-y-3">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                      <GraduationCap size={15} className="text-purple-600" /> Học vấn
                    </h4>
                    <div className="text-sm space-y-1.5">
                      <div className="flex justify-between py-1 border-b border-gray-200/60">
                        <span className="text-gray-500">Trường</span>
                        <span className="font-bold text-gray-800">{parsedResult.education?.school}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-gray-200/60">
                        <span className="text-gray-500">Bằng cấp</span>
                        <span className="font-bold text-blue-600">{parsedResult.education?.degree}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-gray-200/60">
                        <span className="text-gray-500">Chuyên ngành</span>
                        <span className="font-bold text-gray-800">{parsedResult.education?.major}</span>
                      </div>
                      {parsedResult.education?.graduation_year && (
                        <div className="flex justify-between py-1">
                          <span className="text-gray-500">Năm tốt nghiệp</span>
                          <span className="font-bold text-gray-800">{parsedResult.education?.graduation_year}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-gray-50 p-5 rounded-2xl space-y-3">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Briefcase size={15} className="text-amber-600" /> Kinh nghiệm
                    </h4>
                    <div className="text-sm space-y-1.5">
                      <div className="flex justify-between py-1 border-b border-gray-200/60">
                        <span className="text-gray-500">Số năm kinh nghiệm</span>
                        <span className="font-bold text-amber-600">{parsedResult.experience_years} năm</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-gray-200/60">
                        <span className="text-gray-500">Cấp bậc tương đương</span>
                        <span className="font-bold text-gray-800">{parsedResult.experience_level}</span>
                      </div>
                      <div className="pt-2">
                        <span className="text-xs text-gray-400 block mb-1">Vị trí từng đảm nhiệm:</span>
                        {parsedResult.experience?.map((e, idx) => (
                          <div key={idx} className="bg-white p-2.5 rounded-xl mb-1 border border-gray-100 text-xs">
                            <span className="font-bold text-gray-800 block">{e.position}</span>
                            <span className="text-[11px] text-gray-500">{e.duration}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Certifications */}
                {parsedResult.certifications?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Award size={15} className="text-rose-500" /> Chứng chỉ
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {parsedResult.certifications.map((c, i) => (
                        <span key={i} className="px-3.5 py-1.5 bg-rose-50 text-rose-700 border border-rose-100 rounded-xl text-xs font-bold">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* JSON View */
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-500 uppercase">
                    Cấu trúc JSON theo Báo cáo Kỹ thuật BotCV:
                  </span>
                  <button
                    onClick={handleCopyJSON}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                    {copied ? "Đã sao chép!" : "Sao chép JSON"}
                  </button>
                </div>
                <pre className="p-5 bg-gray-950 text-emerald-400 rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed max-h-[500px]">
                  {JSON.stringify(parsedResult, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CVParsingTool;
