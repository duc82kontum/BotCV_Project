import React, { useContext } from 'react';
import { Briefcase, MapPin, DollarSign, Calendar, Clock, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

const JobCard = ({ job }) => {
  const { t } = useContext(AppContext);
  const navigate = useNavigate();
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  const getSalaryDisplay = () => {
    if (job.salary?.negotiable) return t.jobCard.negotiable;
    if (job.salary?.min && job.salary?.max) {
      return `${job.salary.min} - ${job.salary.max} triệu`;
    }
    return t.jobCard.attractive;
  };

  const getLogoUrl = () => {
    if (job.logoName) {
      try {
        return new URL(`../assets/logo cong ty/${job.logoName}`, import.meta.url).href;
      } catch (err) {
        return null;
      }
    }

    if (job.recruiter && job.recruiter.logo) {
      const logoPath = job.recruiter.logo;
      if (logoPath.startsWith('http')) return logoPath;
      if (logoPath.includes('C:')) return null;

      const cleanPath = logoPath.replace(/\\/g, "/");
      return cleanPath.startsWith('/')
        ? `${backendUrl}${cleanPath}`
        : `${backendUrl}/${cleanPath}`;
    }

    return null;
  };

  const logoUrl = getLogoUrl();
  const companyName = job.recruiter?.companyName || 'Doanh nghiệp uy tín';

  const getCompanyInitial = (name) => {
    if (!name) return 'CV';
    const words = name.trim().split(/\s+/);
    if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const getAvatarGradient = (str) => {
    const gradients = [
      'from-blue-600 to-indigo-600',
      'from-emerald-500 to-teal-600',
      'from-purple-600 to-violet-600',
      'from-red-500 to-rose-600',
      'from-amber-500 to-orange-600',
      'from-cyan-500 to-blue-600',
      'from-indigo-600 to-purple-600'
    ];
    let hash = 0;
    for (let i = 0; i < (str || '').length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return gradients[Math.abs(hash) % gradients.length];
  };

  const formatDeadline = (dateInput) => {
    if (!dateInput) return 'Đang tuyển';
    const date = dateInput.$date ? new Date(dateInput.$date) : new Date(dateInput);
    return isNaN(date.getTime()) ? 'Đang tuyển' : date.toLocaleDateString('vi-VN');
  };

  return (
    <div
      onClick={() => navigate(`/apply-job/${job._id}`)}
      className="bg-white border border-gray-100 hover:border-blue-400 p-5 rounded-2xl shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col justify-between relative overflow-hidden"
    >
      <div>
        {/* Top bar: Company Avatar & Badges */}
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div className="w-13 h-13 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100 overflow-hidden shadow-2xs shrink-0 group-hover:scale-105 transition-transform">
            {logoUrl ? (
              <img src={logoUrl} alt={companyName} className="w-full h-full object-contain p-1" />
            ) : (
              <div className={`w-full h-full bg-linear-to-br ${getAvatarGradient(companyName)} text-white flex items-center justify-center font-black text-sm`}>
                {getCompanyInitial(companyName)}
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-1.5">
            {job.category && (
              <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md truncate max-w-[120px]">
                {job.category}
              </span>
            )}
            <span className="text-[10px] font-bold px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md">
              {job.type || 'On-site'}
            </span>
          </div>
        </div>

        {/* Job Title */}
        <h3 className="font-bold text-base text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1 mb-1" title={job.title}>
          {job.title || 'Vị trí tuyển dụng'}
        </h3>

        {/* Company Name */}
        <p className="text-gray-500 font-medium text-xs mb-3.5 truncate" title={companyName}>
          {companyName}
        </p>

        {/* Info Grid (TopCV Style Pills) */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {/* Mức lương */}
          <span className="inline-flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
            <DollarSign size={12} className="mr-0.5 shrink-0" />
            {getSalaryDisplay()}
          </span>

          {/* Địa điểm */}
          <span className="inline-flex items-center text-xs font-medium text-gray-600 bg-gray-50 px-2 py-1 rounded-lg truncate max-w-[140px]">
            <MapPin size={12} className="mr-1 text-gray-400 shrink-0" />
            <span className="truncate">{job.district || job.provinceCode || t.jobCard.nationwide}</span>
          </span>

          {/* Kinh nghiệm */}
          {job.experiences && (
            <span className="inline-flex items-center text-xs font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded-lg">
              <Clock size={12} className="mr-1 text-gray-400 shrink-0" />
              <span>{job.experiences}</span>
            </span>
          )}
        </div>
      </div>

      {/* Footer bar */}
      <div className="pt-3 border-t border-gray-50 flex items-center justify-between text-xs">
        <span className="text-[11px] text-gray-400 flex items-center gap-1 font-medium">
          <Calendar size={12} className="text-gray-400" />
          {t.jobCard.deadline} {formatDeadline(job.deadline)}
        </span>

        <span className="font-bold text-blue-600 group-hover:text-blue-700 flex items-center gap-1 group-hover:translate-x-1 transition-all">
          <span>{t.jobCard.apply}</span>
          <span>&rarr;</span>
        </span>
      </div>
    </div>
  );
};

export default JobCard;
