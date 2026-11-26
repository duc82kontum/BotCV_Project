import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AppContext } from '../context/AppContext';
import { Award, Flame, MapPin, DollarSign, ArrowRight, Star, Sparkles } from 'lucide-react';

const ActiveResponseStation = () => {
  const { backendUrl, t } = useContext(AppContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('super'); // 'super' | 'frequent'
  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [timeLeft, setTimeLeft] = useState(24 * 60 + 4); // 00:24:04 countdown giống TopCV

  // Lấy danh sách việc làm thật từ Backend
  useEffect(() => {
    const fetchActiveJobs = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/jobs/all?limit=12`);
        if (data.success) {
          const validJobs = (data.jobs || []).filter((j) => j && j.title);
          setJobs(validJobs);
          setTotalJobs(data.total || validJobs.length);
        }
      } catch (err) {
        console.error('Lỗi tải Trạm Việc Làm Tích Cực Phản Hồi:', err);
      }
    };
    fetchActiveJobs();
  }, [backendUrl]);

  // Đếm ngược tự động cập nhật sau 24 phút
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 24 * 60 + 4));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(Math.floor(timeLeft / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((timeLeft % 3600) / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');

  // Chia danh sách tin đăng theo 2 tab để người dùng chuyển tab thấy dữ liệu thay đổi sinh động
  const displayedJobs =
    activeTab === 'super' ? jobs.slice(0, 6) : jobs.slice(6, 12).length > 0 ? jobs.slice(6, 12) : jobs.slice(0, 6);

  const badgeCount = activeTab === 'super' ? Math.max(totalJobs, displayedJobs.length) : Math.max(Math.floor(totalJobs * 0.6), displayedJobs.length);

  const getSalaryDisplay = (job) => {
    if (job.salary?.negotiable) return 'Thỏa thuận';
    if (job.salary?.min && job.salary?.max) return `${job.salary.min} - ${job.salary.max} triệu`;
    return 'Lương hấp dẫn';
  };

  const getCompanyInitial = (name) => {
    if (!name) return 'CV';
    const words = name.trim().split(/\s+/);
    if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <section className="container mx-auto px-4">
      <div className="relative rounded-3xl overflow-hidden border border-orange-100 bg-linear-to-br from-orange-50/90 via-amber-50/40 to-white p-6 sm:p-10 shadow-lg shadow-orange-500/5">
        {/* Background decorative cityscape / glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-400/10 rounded-full blur-3xl pointer-events-none -translate-y-1/3 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-amber-300/10 rounded-full blur-3xl pointer-events-none translate-y-1/3 -translate-x-1/4" />

        {/* Top Header Row + Medal Graphic */}
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 mb-8">
          <div className="max-w-2xl">
            {/* Switch Tabs */}
            <div className="inline-flex items-center p-1 bg-gray-200/70 rounded-full mb-5">
              <button
                type="button"
                onClick={() => setActiveTab('super')}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${activeTab === 'super'
                    ? 'bg-linear-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25'
                    : 'text-gray-700 hover:text-gray-900'
                  }`}
              >
                {t.station.tabSuper}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('frequent')}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${activeTab === 'frequent'
                    ? 'bg-linear-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25'
                    : 'text-gray-700 hover:text-gray-900'
                  }`}
              >
                {t.station.tabFrequent}
              </button>
            </div>

            {/* Title & Subtitle */}
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-2.5">
              {t.station.title}
            </h2>
            <p className="text-gray-600 text-sm sm:text-base font-medium mb-5">
              {t.station.subtitle}
            </p>

            {/* Pill Counter */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-orange-300 shadow-xs mb-6">
              <span className="text-base sm:text-lg font-black text-orange-600">{badgeCount}</span>
              <span className="text-xs sm:text-sm font-bold text-orange-600">
                {activeTab === 'super' ? t.station.superText : t.station.frequentText}
              </span>
            </div>

            {/* Countdown Timer */}
            <div>
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2.5">
                {t.station.autoUpdate}
              </p>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-linear-to-b from-orange-500 to-orange-600 text-white flex flex-col items-center justify-center shadow-md shadow-orange-500/25">
                  <span className="text-xl sm:text-2xl font-black leading-none">{hours}</span>
                  <span className="text-[10px] font-semibold opacity-90 mt-1">{t.station.hours}</span>
                </div>
                <span className="text-orange-500 font-black text-xl">•</span>
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-linear-to-b from-orange-500 to-orange-600 text-white flex flex-col items-center justify-center shadow-md shadow-orange-500/25">
                  <span className="text-xl sm:text-2xl font-black leading-none">{minutes}</span>
                  <span className="text-[10px] font-semibold opacity-90 mt-1">{t.station.minutes}</span>
                </div>
                <span className="text-orange-500 font-black text-xl">•</span>
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-linear-to-b from-orange-500 to-orange-600 text-white flex flex-col items-center justify-center shadow-md shadow-orange-500/25">
                  <span className="text-xl sm:text-2xl font-black leading-none">{seconds}</span>
                  <span className="text-[10px] font-semibold opacity-90 mt-1">{t.station.seconds}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Medal Badge Graphic */}
          <div className="hidden md:flex flex-col items-center justify-center shrink-0 pr-4">
            <div className="relative flex flex-col items-center">
              {/* Ribbon */}
              <div className="w-14 h-8 bg-linear-to-b from-red-600 to-orange-600 rounded-t-md shadow-sm -mb-2 z-0" />
              {/* Golden Star Medal */}
              <div className="w-32 h-32 rounded-full bg-linear-to-br from-amber-300 via-orange-400 to-orange-600 p-2 shadow-2xl shadow-orange-500/30 flex items-center justify-center relative z-10 border-4 border-amber-200">
                <div className="w-full h-full rounded-full bg-linear-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-inner">
                  <Star size={54} className="text-white fill-white drop-shadow-md" />
                </div>
                <Sparkles size={20} className="text-amber-300 absolute -top-2 -right-2 animate-pulse" />
              </div>
            </div>
            <p className="text-xs font-bold text-gray-600 mt-4 text-center">
              {t.station.badgeList} <br />
              <span className="text-orange-600 text-sm font-black">
                {activeTab === 'super' ? t.station.tabSuper : t.station.tabFrequent}
              </span>
            </p>
          </div>
        </div>

        {/* Job Cards Grid inside Active Response Station */}
        {displayedJobs.length > 0 && (
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedJobs.map((job) => {
              const companyName = job.recruiter?.companyName || 'Doanh nghiệp uy tín';
              return (
                <div
                  key={job._id}
                  onClick={() => navigate(`/apply-job/${job._id}`)}
                  className="bg-white rounded-2xl p-4 border border-orange-100 hover:border-orange-400 shadow-xs hover:shadow-lg transition-all cursor-pointer group relative flex items-start gap-3.5"
                >
                  {/* Huy hiệu Phản hồi tích cực góc trên */}
                  <div
                    title="Nhà tuyển dụng phản hồi tích cực"
                    className="w-7 h-7 rounded-full bg-linear-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-sm shrink-0 mt-0.5"
                  >
                    <Flame size={14} className="fill-white" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-orange-50 text-orange-600 border border-orange-200/70">
                        {activeTab === 'super' ? 'Phản hồi vượt trội' : 'Phản hồi nhanh'}
                      </span>
                    </div>

                    <h4
                      className="font-bold text-sm text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-1 mb-0.5"
                      title={job.title}
                    >
                      {job.title}
                    </h4>

                    <p className="text-xs text-gray-500 font-medium truncate mb-2.5">
                      {companyName}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="inline-flex items-center font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                        <DollarSign size={11} className="mr-0.5" />
                        {getSalaryDisplay(job)}
                      </span>
                      <span className="inline-flex items-center text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md truncate max-w-[120px]">
                        <MapPin size={11} className="mr-0.5 text-gray-400 shrink-0" />
                        <span className="truncate">{job.provinceCode || 'Toàn quốc'}</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer CTA */}
        <div className="relative z-10 mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-orange-50 text-orange-600 border border-orange-200 font-bold text-xs sm:text-sm transition-all shadow-xs cursor-pointer"
          >
            <span>{t.station.viewMore}</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default ActiveResponseStation;
