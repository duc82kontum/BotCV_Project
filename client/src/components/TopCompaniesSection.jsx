import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, MapPin, CheckCircle2, ArrowRight, Briefcase } from 'lucide-react';
import { AppContext } from '../context/AppContext';

const TopCompaniesSection = ({ companies = [] }) => {
  const { t } = useContext(AppContext);
  const navigate = useNavigate();
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  // Lọc chỉ lấy các công ty có tên hợp lệ
  const validCompanies = companies.filter(c => c && c.companyName && c.companyName !== 'cong ty hoa huong duong').slice(0, 8);

  if (validCompanies.length === 0) return null;

  const getCompanyInitial = (name) => {
    if (!name) return 'C';
    const words = name.trim().split(/\s+/);
    if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const getCompanyColor = (index) => {
    const colors = [
      'from-blue-600 to-indigo-600',
      'from-red-500 to-rose-600',
      'from-emerald-500 to-teal-600',
      'from-amber-500 to-orange-600',
      'from-purple-600 to-violet-600',
      'from-cyan-500 to-blue-600',
      'from-pink-500 to-rose-600',
      'from-indigo-600 to-blue-700'
    ];
    return colors[index % colors.length];
  };

  return (
    <section className="container mx-auto px-4 my-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">{t.topCompanies.badge}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            {t.topCompanies.title}
          </h2>
          <p className="text-gray-500 text-sm font-medium mt-1">
            {t.topCompanies.subtitle}
          </p>
        </div>

        <button
          onClick={() => navigate('/search')}
          className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group transition-all"
        >
          <span>{t.topCompanies.viewAll}</span>
          <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {validCompanies.map((company, index) => (
          <div
            key={company._id || index}
            onClick={() => navigate(`/search?keyword=${encodeURIComponent(company.companyName)}`)}
            className="group bg-white rounded-2xl p-5 border border-gray-100 hover:border-blue-300 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between relative overflow-hidden"
          >
            {/* Top decorative gradient bar */}
            <div className={`h-1.5 w-full bg-linear-to-r ${getCompanyColor(index)} absolute top-0 left-0`}></div>

            <div>
              {/* Header: Logo & Badge */}
              <div className="flex items-start justify-between mb-4 pt-1">
                <div className={`w-14 h-14 rounded-2xl bg-linear-to-br ${getCompanyColor(index)} text-white flex items-center justify-center font-black text-lg shadow-md shrink-0`}>
                  {getCompanyInitial(company.companyName)}
                </div>

                <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded-full text-[10px] font-bold border border-green-200/60">
                  <CheckCircle2 size={11} className="text-green-600" />
                  <span>{t.topCompanies.verified}</span>
                </span>
              </div>

              {/* Company Name */}
              <h3 className="font-bold text-base text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1 mb-1.5" title={company.companyName}>
                {company.companyName}
              </h3>

              {/* Address */}
              <div className="flex items-center text-xs text-gray-500 mb-4">
                <MapPin size={13} className="mr-1 text-gray-400 shrink-0" />
                <span className="truncate">{company.address || 'Hà Nội / TP.HCM'}</span>
              </div>
            </div>

            {/* Footer: Open Jobs Count & CTA */}
            <div className="pt-3 border-t border-gray-50 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50/80 px-2.5 py-1 rounded-lg">
                <Briefcase size={12} />
                <span>{company.openJobsCount || 5} {t.topCompanies.jobsLabel}</span>
              </span>

              <span className="text-xs font-bold text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all">
                &rarr;
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TopCompaniesSection;
