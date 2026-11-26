import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import JobCard from './JobCard';
import { Sparkles, ArrowRight, Briefcase } from 'lucide-react';
import { AppContext } from '../context/AppContext';

const JobList = () => {
  const { t } = useContext(AppContext);
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const tabs = [
    { id: 'all', label: t.jobList.tabAll },
    { id: 'it', label: t.jobList.tabIT, keyword: 'Công nghệ thông tin' },
    { id: 'sales', label: t.jobList.tabSales, keyword: 'Kinh doanh' },
    { id: 'marketing', label: t.jobList.tabMarketing, keyword: 'Marketing' },
    { id: 'high_salary', label: t.jobList.tabHighSalary, isHighSalary: true },
  ];

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const apiBase = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
        const response = await axios.get(`${apiBase}/api/jobs/all?limit=24`);

        if (response.data.success) {
          const validJobs = response.data.jobs.filter(job => job && job.title);
          setJobs(validJobs);
          setFilteredJobs(validJobs);
        }
      } catch (error) {
        console.error("Lỗi lấy danh sách công việc:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab.id);
    if (tab.id === 'all') {
      setFilteredJobs(jobs);
    } else if (tab.isHighSalary) {
      setFilteredJobs(jobs.filter(j => (j.salary?.max && j.salary.max >= 20) || (j.salary?.min && j.salary.min >= 20)));
    } else if (tab.keyword) {
      setFilteredJobs(jobs.filter(j => j.category && j.category.toLowerCase().includes(tab.keyword.toLowerCase())));
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">{t.jobList.loading}</p>
      </div>
    );
  }

  return (
    <div className="py-6">
      {/* Header section TopCV style */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">{t.jobList.badge}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            {t.jobList.title}
          </h2>
          <p className="text-gray-500 text-sm font-medium mt-1">
            {t.jobList.subtitle}
          </p>
        </div>

        <button
          onClick={() => navigate('/search')}
          className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group transition-all"
        >
          <span>{t.jobList.viewAll} ({jobs.length}) {t.jobList.jobsSuffix}</span>
          <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab)}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'bg-gray-100 hover:bg-gray-200/80 text-gray-600'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Job Grid */}
      {filteredJobs.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredJobs.slice(0, 9).map(job => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>

          {filteredJobs.length > 9 && (
            <div className="mt-10 text-center">
              <button
                onClick={() => navigate('/search')}
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold rounded-2xl text-xs sm:text-sm transition-all border border-blue-200/60 shadow-xs active:scale-95"
              >
                <span>{t.jobList.loadMorePrefix} {filteredJobs.length - 9} {t.jobList.loadMoreSuffix}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16 bg-gray-50/70 rounded-3xl border border-dashed border-gray-200">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <Briefcase size={22} />
          </div>
          <p className="text-gray-700 font-bold text-sm">{t.jobList.emptyTitle}</p>
          <p className="text-gray-400 text-xs mt-1">{t.jobList.emptySub}</p>
          <button
            onClick={() => handleTabChange(tabs[0])}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700"
          >
            {t.jobList.emptyBtn}
          </button>
        </div>
      )}
    </div>
  );
};

export default JobList;
