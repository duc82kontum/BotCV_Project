import React, { useState } from 'react';
import { 
  X, Check, Copy, User, Mail, Phone, MapPin, Award, 
  GraduationCap, Briefcase, Code, Sparkles, FileText, CheckCircle2 
} from 'lucide-react';
import { toast } from 'react-toastify';

const CVParsingModal = ({ isOpen, onClose, data, onApplyToForm }) => {
  const [activeTab, setActiveTab] = useState('visual'); // 'visual' | 'json'
  const [copied, setCopied] = useState(false);

  if (!isOpen || !data) return null;

  const handleCopyJSON = () => {
    try {
      navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      toast.success("Đã sao chép cấu trúc JSON vào bộ nhớ đệm!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Không thể sao chép");
    }
  };

  const personalInfo = data.personal_info || data.personalInfo || {};
  const skills = data.skills || [];
  const soft_skills = data.soft_skills || [];
  const education = data.education || {};
  const experience_years = data.experience_years ?? 0;
  const experience_level = data.experience_level || "Nhân viên";
  const experience = data.experience || [];
  const certifications = data.certifications || [];
  const summary = data.summary || "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* === HEADER === */}
        <div className="p-5 md:p-6 bg-linear-to-r from-blue-600 via-indigo-600 to-blue-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <Sparkles size={22} className="animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-black tracking-tight">AI Bóc tách Hồ sơ (CV Parsing)</h2>
              <p className="text-xs text-blue-100 opacity-90 font-medium">
                Chuyển đổi tài liệu CV phi cấu trúc sang dữ liệu JSON chuẩn hóa (Độ chính xác &gt;92%)
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* === TABS SELECTOR === */}
        <div className="flex border-b border-gray-100 bg-gray-50/70 px-6 gap-6 text-xs font-bold uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('visual')}
            className={`py-3.5 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'visual'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <User size={15} /> Thẻ thông tin trực quan
          </button>
          <button
            onClick={() => setActiveTab('json')}
            className={`py-3.5 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'json'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <Code size={15} /> Dữ liệu JSON chuẩn hóa
          </button>
        </div>

        {/* === BODY === */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'visual' ? (
            <>
              {/* 1. Tóm tắt AI */}
              {summary && (
                <div className="bg-linear-to-r from-blue-50 to-indigo-50/50 p-4 rounded-2xl border border-blue-100 text-gray-700 text-sm leading-relaxed flex items-start gap-3">
                  <Sparkles size={20} className="text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-blue-900 block mb-0.5 text-xs uppercase tracking-wide">Tóm tắt năng lực (AI Summary):</span>
                    {summary}
                  </div>
                </div>
              )}

              {/* 2. Thông tin cá nhân */}
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <User size={15} className="text-blue-600" /> Thông tin cá nhân
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <span className="text-[11px] text-gray-400 block font-medium">Họ và tên</span>
                    <span className="font-bold text-gray-800">{personalInfo.name || "Chưa xác định"}</span>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <span className="text-[11px] text-gray-400 block font-medium flex items-center gap-1"><Mail size={11} /> Email</span>
                    <span className="font-bold text-gray-800 truncate block">{personalInfo.email || "Chưa phát hiện"}</span>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <span className="text-[11px] text-gray-400 block font-medium flex items-center gap-1"><Phone size={11} /> Số điện thoại</span>
                    <span className="font-bold text-gray-800">{personalInfo.phone || "Chưa phát hiện"}</span>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <span className="text-[11px] text-gray-400 block font-medium flex items-center gap-1"><MapPin size={11} /> Địa chỉ / Tỉnh thành</span>
                    <span className="font-bold text-gray-800">{personalInfo.address || "Toàn quốc"}</span>
                  </div>
                </div>
              </div>

              {/* 3. Kỹ năng (Hard & Soft Skills) */}
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Code size={15} className="text-emerald-600" /> Kỹ năng đã phát hiện ({skills.length + soft_skills.length})
                </h3>
                
                {skills.length > 0 && (
                  <div>
                    <span className="text-xs font-bold text-gray-700 block mb-2">Kỹ năng chuyên môn / Kỹ thuật:</span>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill, idx) => (
                        <span 
                          key={idx}
                          className="px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-xl text-xs font-bold"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {soft_skills.length > 0 && (
                  <div>
                    <span className="text-xs font-bold text-gray-700 block mb-2">Kỹ năng mềm:</span>
                    <div className="flex flex-wrap gap-2">
                      {soft_skills.map((skill, idx) => (
                        <span 
                          key={idx}
                          className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-xs font-bold"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Học vấn & Kinh nghiệm */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Học vấn */}
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                    <GraduationCap size={15} className="text-purple-600" /> Học vấn & Bằng cấp
                  </h3>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                      <span className="text-gray-500">Trường đào tạo</span>
                      <span className="font-bold text-gray-800 text-right">{education.school || "Đại học"}</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                      <span className="text-gray-500">Bằng cấp</span>
                      <span className="font-bold text-blue-600">{education.degree || "Cử nhân"}</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                      <span className="text-gray-500">Chuyên ngành</span>
                      <span className="font-bold text-gray-800">{education.major || "Chưa cập nhật"}</span>
                    </div>
                    {education.graduation_year && (
                      <div className="flex justify-between items-center py-1.5">
                        <span className="text-gray-500">Năm tốt nghiệp</span>
                        <span className="font-bold text-gray-800">{education.graduation_year}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Kinh nghiệm */}
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                    <Briefcase size={15} className="text-amber-600" /> Kinh nghiệm làm việc
                  </h3>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                      <span className="text-gray-500">Số năm kinh nghiệm</span>
                      <span className="font-bold text-amber-600">{experience_years} năm</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                      <span className="text-gray-500">Cấp bậc tương đương</span>
                      <span className="font-bold text-gray-800">{experience_level}</span>
                    </div>
                    <div className="pt-1">
                      <span className="text-xs text-gray-400 block mb-1">Vị trí / Vai trò gần nhất:</span>
                      {experience.map((exp, i) => (
                        <div key={i} className="text-xs bg-gray-50 p-2.5 rounded-xl mb-1.5 font-medium text-gray-700">
                          <span className="font-bold text-gray-900 block">{exp.position}</span>
                          <span className="text-[11px] text-gray-500">{exp.duration}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. Chứng chỉ */}
              {certifications.length > 0 && (
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Award size={15} className="text-rose-500" /> Chứng chỉ chuyên môn
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {certifications.map((c, i) => (
                      <span key={i} className="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-100 rounded-xl text-xs font-bold">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* === JSON TAB === */
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-500 uppercase">
                  JSON Schema Chuẩn hóa (Mục 4.2 Báo cáo BotCV)
                </span>
                <button
                  onClick={handleCopyJSON}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                  {copied ? "Đã copy!" : "Sao chép JSON"}
                </button>
              </div>
              <pre className="p-4 bg-gray-900 text-green-400 rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed max-h-[460px]">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* === FOOTER === */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 text-xs font-bold transition-colors"
          >
            Đóng
          </button>

          {onApplyToForm && (
            <button
              type="button"
              onClick={() => {
                onApplyToForm(data);
                onClose();
              }}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 size={16} /> Áp dụng vào Hồ sơ cá nhân
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CVParsingModal;
