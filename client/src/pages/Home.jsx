import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AppContext } from '../context/AppContext';
import Hero from '../components/Hero';
import BannerCarousel from '../components/BannerCarousel';
import JobList from '../components/JobList';
import TopCompaniesSection from '../components/TopCompaniesSection';
import AIFeaturesBanner from '../components/AIFeaturesBanner';
import ActiveResponseStation from '../components/ActiveResponseStation';
import {
  Briefcase,
  Building2,
  Users,
  Layers,
  TrendingUp,
  ShieldCheck,
  Zap,
  ArrowRight,
  Sparkles,
  Code2,
  DollarSign,
  Megaphone,
  Palette,
  Headphones,
  CheckCircle2
} from 'lucide-react';

const Home = () => {
  const { backendUrl, t } = useContext(AppContext);
  const navigate = useNavigate();

  // State lưu trữ dữ liệu ngành nghề & thống kê thực tế từ DB
  const [industries, setIndustries] = useState([]);
  const [stats, setStats] = useState({
    candidates: 0,
    companies: 0,
    jobs: 0,
    industries: 0,
    categoryCounts: [],
    featuredCompanies: []
  });
  const [loadingStats, setLoadingStats] = useState(true);

  // 1. Lấy thông số thống kê HỆ THỐNG THẬT từ Database
  const fetchSystemStats = async () => {
    try {
      setLoadingStats(true);
      const { data } = await axios.get(`${backendUrl}/api/jobs/stats`);
      if (data.success && data.stats) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Lỗi lấy thông số thống kê thật:", error);
    } finally {
      setLoadingStats(false);
    }
  };

  // 2. Lấy danh sách ngành nghề thực tế
  const fetchIndustries = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/list-industry`);
      if (data.success) {
        setIndustries(data.data.slice(0, 8));
      }
    } catch (error) {
      console.error("Lỗi lấy danh mục ngành nghề:", error);
    }
  };

  useEffect(() => {
    fetchSystemStats();
    fetchIndustries();
  }, [backendUrl]);

  // Hàm lấy số lượng việc làm thật theo tên ngành nghề
  const getJobCountForCategory = (categoryName) => {
    if (!stats.categoryCounts || stats.categoryCounts.length === 0) return 0;
    const found = stats.categoryCounts.find(
      c => c._id && c._id.toLowerCase().includes(categoryName.toLowerCase())
    );
    return found ? found.count : 0;
  };

  // Icon theo từng ngành nghề
  const getIndustryIcon = (name, index) => {
    const n = (name || '').toLowerCase();
    if (n.includes('công nghệ') || n.includes('it') || n.includes('lập trình')) {
      return <Code2 className="text-blue-600" size={24} />;
    }
    if (n.includes('kinh doanh') || n.includes('bán hàng') || n.includes('sales')) {
      return <TrendingUp className="text-emerald-600" size={24} />;
    }
    if (n.includes('marketing') || n.includes('truyền thông')) {
      return <Megaphone className="text-purple-600" size={24} />;
    }
    if (n.includes('tài chính') || n.includes('kế toán')) {
      return <DollarSign className="text-amber-600" size={24} />;
    }
    if (n.includes('thiết kế') || n.includes('đồ họa')) {
      return <Palette className="text-rose-600" size={24} />;
    }
    if (n.includes('nhân sự') || n.includes('hành chính')) {
      return <Users className="text-cyan-600" size={24} />;
    }
    if (n.includes('dịch vụ') || n.includes('khách hàng')) {
      return <Headphones className="text-indigo-600" size={24} />;
    }
    return <Briefcase className="text-blue-600" size={24} />;
  };

  return (
    <div className="flex flex-col gap-12 sm:gap-16 pb-20">
      {/* 1. HERO SECTION PHONG CÁCH TOPCV */}
      <Hero />

      {/* 1.5. BANNER CHUYỂN ĐỘNG NỔI BẬT */}
      <BannerCarousel />

      {/* 2. THỐNG KÊ THÔNG SỐ THẬT TỪ HỆ THỐNG (TopCV Widget Style) */}
      <section className="container mx-auto px-4 -mt-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xl shadow-blue-500/5 relative overflow-hidden">
          {/* Tag xác nhận dữ liệu thật */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 mb-6 border-b border-gray-100 gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                {t.home.realtimeTitle}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-gray-400 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
              {t.home.realtimeBadge}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {/* Ứng viên */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 shadow-xs">
                <Users size={28} />
              </div>
              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                  {loadingStats ? "..." : `${stats.candidates}+`}
                </h3>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-0.5">
                  {t.home.candidates}
                </p>
                <p className="text-[11px] text-gray-400 hidden sm:block">{t.home.candidatesSub}</p>
              </div>
            </div>

            {/* Doanh nghiệp */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 shadow-xs">
                <Building2 size={28} />
              </div>
              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                  {loadingStats ? "..." : `${stats.companies}+`}
                </h3>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-0.5">
                  {t.home.companies}
                </p>
                <p className="text-[11px] text-gray-400 hidden sm:block">{t.home.companiesSub}</p>
              </div>
            </div>

            {/* Việc làm */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 shadow-xs">
                <Briefcase size={28} />
              </div>
              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                  {loadingStats ? "..." : `${stats.jobs}+`}
                </h3>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-0.5">
                  {t.home.jobs}
                </p>
                <p className="text-[11px] text-gray-400 hidden sm:block">{t.home.jobsSub}</p>
              </div>
            </div>

            {/* Ngành nghề */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 shadow-xs">
                <Layers size={28} />
              </div>
              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                  {loadingStats ? "..." : `${stats.industries}+`}
                </h3>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-0.5">
                  {t.home.industries}
                </p>
                <p className="text-[11px] text-gray-400 hidden sm:block">{t.home.industriesSub}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TOP CÔNG TY HÀNG ĐẦU (TopCV Spotlight) */}
      <TopCompaniesSection companies={stats.featuredCompanies} />

      {/* 4. TOP NGÀNH NGHỀ NỔI BẬT (Kèm số lượng việc làm thật) */}
      <section className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600 animate-pulse"></span>
              <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">{t.home.marketBadge}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              {t.home.topIndustriesTitle}
            </h2>
            <p className="text-gray-500 text-sm font-medium mt-1">
              {t.home.topIndustriesSub}
            </p>
          </div>

          <button
            onClick={() => navigate('/search')}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group transition-all"
          >
            <span>{t.home.viewAllIndustries}</span>
            <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {industries.length > 0 ? (
            industries.map((item, idx) => {
              const realCount = getJobCountForCategory(item.name);
              return (
                <div
                  key={idx}
                  onClick={() => navigate(`/search?category=${encodeURIComponent(item.name)}`)}
                  className="group bg-white p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-gray-100 hover:border-blue-400 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-50 group-hover:scale-110 transition-all">
                      {getIndustryIcon(item.name, idx)}
                    </div>
                    <h4 className="font-bold text-gray-800 text-sm sm:text-base mb-1 group-hover:text-blue-600 transition-colors line-clamp-1">
                      {item.name}
                    </h4>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-400 group-hover:text-blue-600 transition-colors">
                      {realCount > 0 ? `${realCount} ${t.home.jobsUnit}` : t.home.updating}
                    </span>
                    <span className="text-gray-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all text-xs font-bold">
                      &rarr;
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full py-12 text-center text-gray-400 italic">
              {t.home.loadingIndustries}
            </div>
          )}
        </div>
      </section>

      {/* 5. TIỆN ÍCH AI ĐỘT PHÁ (AI CV Parsing & AI Job Matching) */}
      <AIFeaturesBanner />

      {/* 6. DANH SÁCH VIỆC LÀM MỚI NHẤT (TopCV Style) */}
      <section className="container mx-auto px-4">
        <JobList />
      </section>

      {/* 6.5. TRẠM VIỆC LÀM TÍCH CỰC PHẢN HỒI */}
      <ActiveResponseStation />

      {/* 7. SECTION LỢI THẾ BOTCV (Tại sao chọn BotCV) */}
      <section className="container mx-auto px-4">
        <div className="bg-linear-to-b from-gray-50 to-white py-14 px-6 sm:px-12 rounded-3xl border border-gray-100">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h3 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mb-3">
              {t.home.whyTitle}
            </h3>
            <p className="text-gray-500 text-sm font-medium">
              {t.home.whySub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col items-center text-center">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
                <Sparkles size={28} />
              </div>
              <h4 className="text-base font-bold text-gray-900 mb-2">{t.home.why1Title}</h4>
              <p className="text-xs text-gray-500 leading-relaxed font-medium">
                {t.home.why1Desc}
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col items-center text-center">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
                <ShieldCheck size={28} />
              </div>
              <h4 className="text-base font-bold text-gray-900 mb-2">{t.home.why2Title}</h4>
              <p className="text-xs text-gray-500 leading-relaxed font-medium">
                {t.home.why2Desc}
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col items-center text-center">
              <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-4">
                <Zap size={28} />
              </div>
              <h4 className="text-base font-bold text-gray-900 mb-2">{t.home.why3Title}</h4>
              <p className="text-xs text-gray-500 leading-relaxed font-medium">
                {t.home.why3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
