import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Search, MapPin, Filter, X, ChevronDown, ChevronUp, Briefcase, History } from 'lucide-react';
import JobCard from '../components/JobCard';
import PopularKeywordsDropdown from '../components/PopularKeywordsDropdown';
import LocationSelectDropdown from '../components/LocationSelectDropdown';
import { AppContext } from '../context/AppContext';

const SearchJobs = () => {
  const { backendUrl, token, role } = useContext(AppContext);
  const [searchParams, setSearchParams] = useSearchParams();

  // State cho form tìm kiếm
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [province, setProvince] = useState(searchParams.get('province') || '');
  const [showFilters, setShowFilters] = useState(false);
  const [showKeywords, setShowKeywords] = useState(false);
  const [showLocations, setShowLocations] = useState(false);

  // State cho bộ lọc nâng cao
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    type: searchParams.get('type') || '',
    time: searchParams.get('time') || '',
    level: searchParams.get('level') || '',
    minSalary: searchParams.get('minSalary') || '',
    maxSalary: searchParams.get('maxSalary') || '',
  });

  // State cho kết quả
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // State cho danh sách ngành nghề
  const [industries, setIndustries] = useState([]);

  // State cho lịch sử tìm kiếm (chỉ khi đã đăng nhập)
  const [searchHistory, setSearchHistory] = useState([]);

  // Lấy lịch sử tìm kiếm khi đã đăng nhập
  useEffect(() => {
    const fetchSearchHistory = async () => {
      if (!token || role !== 'user') {
        setSearchHistory([]);
        return;
      }
      try {
        const { data } = await axios.get(`${backendUrl}/api/user/search-history`, {
          headers: { token }
        });
        if (data.success) {
          setSearchHistory(data.searchHistory || []);
        }
      } catch (err) {
        console.error("Lỗi lấy lịch sử tìm kiếm:", err);
      }
    };
    fetchSearchHistory();
  }, [backendUrl, token, role]);

  // Lưu lịch sử tìm kiếm
  const saveHistory = async (kw, prov) => {
    if (!token || role !== 'user') return;
    if (!kw?.trim() && !prov?.trim()) return;
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/user/search-history`,
        { keyword: kw.trim(), province: prov.trim() },
        { headers: { token } }
      );
      if (data.success) {
        setSearchHistory(data.searchHistory || []);
      }
    } catch (err) {
      console.error("Lỗi lưu lịch sử tìm kiếm:", err);
    }
  };

  // Xóa 1 mục hoặc toàn bộ lịch sử tìm kiếm
  const handleDeleteHistory = async (id = null) => {
    if (!token || role !== 'user') return;
    try {
      const url = id
        ? `${backendUrl}/api/user/search-history/${id}`
        : `${backendUrl}/api/user/search-history`;
      const { data } = await axios.delete(url, { headers: { token } });
      if (data.success) {
        setSearchHistory(data.searchHistory || []);
      }
    } catch (err) {
      console.error("Lỗi xóa lịch sử tìm kiếm:", err);
    }
  };

  // Lấy danh mục ngành nghề
  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/admin/list-industry`);
        if (data.success) setIndustries(data.data);
      } catch (err) {
        console.error("Lỗi lấy ngành nghề");
      }
    };
    fetchIndustries();
  }, [backendUrl]);

  // Hàm tìm kiếm chính
  const fetchJobs = async (currentPage = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (keyword.trim()) params.append('keyword', keyword.trim());
      if (province.trim()) params.append('province', province.trim());
      if (filters.category) params.append('category', filters.category);
      if (filters.type) params.append('type', filters.type);
      if (filters.time) params.append('time', filters.time);
      if (filters.level) params.append('level', filters.level);
      if (filters.minSalary) params.append('minSalary', filters.minSalary);
      if (filters.maxSalary) params.append('maxSalary', filters.maxSalary);
      params.append('page', currentPage);
      params.append('limit', 12);

      const { data } = await axios.get(`${backendUrl}/api/jobs/all?${params.toString()}`);

      if (data.success) {
        setJobs(data.jobs || []);
        setTotal(data.total || 0);
        setPage(data.page || 1);
        setTotalPages(data.totalPages || 1);
      }
    } catch (error) {
      console.error("Lỗi tìm kiếm:", error);
    } finally {
      setLoading(false);
    }
  };

  // Tự động tìm kiếm khi URL params thay đổi (lần đầu vào trang)
  useEffect(() => {
    fetchJobs(1);
  }, []);

  // Xử lý submit form tìm kiếm
  const handleSearch = (e) => {
    e?.preventDefault?.();
    setPage(1);
    // Cập nhật URL params
    const params = {};
    if (keyword.trim()) params.keyword = keyword.trim();
    if (province.trim()) params.province = province.trim();
    if (filters.category) params.category = filters.category;
    if (filters.type) params.type = filters.type;
    if (filters.time) params.time = filters.time;
    if (filters.level) params.level = filters.level;
    if (filters.minSalary) params.minSalary = filters.minSalary;
    if (filters.maxSalary) params.maxSalary = filters.maxSalary;
    setSearchParams(params);
    fetchJobs(1);
    saveHistory(keyword, province);
  };

  // Xử lý chuyển trang
  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
    fetchJobs(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Xóa tất cả bộ lọc
  const clearFilters = () => {
    setKeyword('');
    setProvince('');
    setFilters({ category: '', type: '', time: '', level: '', minSalary: '', maxSalary: '' });
    setSearchParams({});
    setPage(1);
    // Fetch tất cả jobs
    setTimeout(() => fetchJobs(1), 0);
  };

  // Đếm số filter đang active
  const activeFilterCount = [
    filters.category, filters.type, filters.time, filters.level, 
    filters.minSalary, filters.maxSalary
  ].filter(Boolean).length;

  return (
    <div className="py-8 animate-fadeIn">
      {/* === HEADER TÌM KIẾM === */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Cơ hội việc làm</h1>
        <p className="text-gray-500">Khám phá hàng ngàn cơ hội nghề nghiệp phù hợp với bạn</p>
      </div>

      {/* === THANH TÌM KIẾM CHÍNH === */}
      <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-3 mb-6">
        <div className="flex flex-col md:flex-row gap-2 relative">
          {/* Input từ khóa */}
          <div className="flex-1 flex items-center px-4 bg-gray-50 rounded-xl relative">
            <Search className="text-gray-400 mr-3 shrink-0" size={20} />
            <input
              type="text"
              placeholder="Tên công việc, kỹ năng, từ khóa..."
              className="w-full py-3 outline-none bg-transparent text-gray-700 text-sm"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onFocus={() => { setShowKeywords(true); setShowLocations(false); }}
              onClick={() => { setShowKeywords(true); setShowLocations(false); }}
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword('')}
                className="text-gray-400 hover:text-gray-600 mr-1 p-1 shrink-0"
              >
                <X size={16} />
              </button>
            )}

            {/* Dropdown gợi ý từ khóa */}
            <PopularKeywordsDropdown
              isOpen={showKeywords}
              onClose={() => setShowKeywords(false)}
              onSelectKeyword={(kw) => {
                setKeyword(kw);
                setShowKeywords(false);
              }}
              currentKeyword={keyword}
            />
          </div>

          {/* Input địa điểm (TopCV style) */}
          <div
            className="flex-1 flex items-center px-4 bg-gray-50 rounded-xl relative cursor-pointer"
            onClick={() => { setShowLocations(true); setShowKeywords(false); }}
          >
            <MapPin className="text-gray-400 mr-3 shrink-0" size={20} />
            <input
              type="text"
              readOnly
              placeholder="Tỉnh / Thành phố..."
              className="w-full py-3 outline-none bg-transparent text-gray-700 text-sm cursor-pointer select-none truncate"
              value={province}
            />
            <div className="flex items-center gap-1 shrink-0">
              {province && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setProvince('');
                  }}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <X size={16} />
                </button>
              )}
              <ChevronDown size={16} className={`text-gray-400 transition-transform ${showLocations ? 'rotate-180' : ''}`} />
            </div>

            {/* Dropdown danh sách địa điểm 2 cột TopCV */}
            <LocationSelectDropdown
              isOpen={showLocations}
              onClose={() => setShowLocations(false)}
              selectedLocation={province}
              onApply={(locStr) => {
                setProvince(locStr);
                setShowLocations(false);
              }}
            />
          </div>

          {/* Nút tìm kiếm + toggle bộ lọc */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-3 rounded-xl font-bold flex items-center gap-2 transition-all border ${
                showFilters || activeFilterCount > 0
                  ? 'bg-blue-50 text-blue-600 border-blue-200' 
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              }`}
            >
              <Filter size={18} />
              <span className="hidden sm:inline">Bộ lọc</span>
              {activeFilterCount > 0 && (
                <span className="bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
              {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md active:scale-95"
            >
              Tìm kiếm
            </button>
          </div>
        </div>
      </form>

      {/* === LỊCH SỬ TÌM KIẾM (Khi đã đăng nhập) === */}
      {token && role === 'user' && searchHistory.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 flex items-center gap-1 mr-1">
            <History size={14} /> Tìm kiếm gần đây:
          </span>
          {searchHistory.map((item) => {
            const label = [item.keyword, item.province].filter(Boolean).join(' • ');
            return (
              <div
                key={item._id}
                className="inline-flex items-center gap-1.5 bg-white border border-gray-200 hover:border-blue-300 rounded-full px-3 py-1 text-xs text-gray-700 shadow-xs transition"
              >
                <button
                  type="button"
                  onClick={() => {
                    const kw = item.keyword || '';
                    const prov = item.province || '';
                    setKeyword(kw);
                    setProvince(prov);
                    setPage(1);
                    const params = {};
                    if (kw) params.keyword = kw;
                    if (prov) params.province = prov;
                    if (filters.category) params.category = filters.category;
                    if (filters.type) params.type = filters.type;
                    if (filters.time) params.time = filters.time;
                    if (filters.level) params.level = filters.level;
                    if (filters.minSalary) params.minSalary = filters.minSalary;
                    if (filters.maxSalary) params.maxSalary = filters.maxSalary;
                    setSearchParams(params);
                    setTimeout(() => fetchJobs(1), 0);
                    saveHistory(kw, prov);
                  }}
                  className="hover:text-blue-600 font-medium"
                >
                  {label}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteHistory(item._id)}
                  className="text-gray-400 hover:text-red-500 transition"
                  title="Xóa"
                >
                  <X size={12} />
                </button>
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => handleDeleteHistory()}
            className="text-xs text-gray-400 hover:text-red-500 underline ml-1"
          >
            Xóa tất cả
          </button>
        </div>
      )}

      {/* === BỘ LỌC NÂNG CAO (Ẩn/Hiện) === */}
      {showFilters && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6 animate-fadeIn">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <Filter size={18} className="text-blue-600" />
              Bộ lọc nâng cao
            </h3>
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className="text-sm text-red-500 hover:text-red-600 font-medium">
                Xóa tất cả bộ lọc
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Ngành nghề */}
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-600">Ngành nghề</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters(f => ({...f, category: e.target.value}))}
                className="w-full p-2.5 border border-gray-200 rounded-xl bg-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tất cả ngành nghề</option>
                {industries.map((ind, i) => (
                  <option key={i} value={ind.name}>{ind.name}</option>
                ))}
              </select>
            </div>

            {/* Hình thức */}
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-600">Hình thức làm việc</label>
              <select
                value={filters.type}
                onChange={(e) => setFilters(f => ({...f, type: e.target.value}))}
                className="w-full p-2.5 border border-gray-200 rounded-xl bg-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tất cả</option>
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            {/* Thời gian */}
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-600">Thời gian làm việc</label>
              <select
                value={filters.time}
                onChange={(e) => setFilters(f => ({...f, time: e.target.value}))}
                className="w-full p-2.5 border border-gray-200 rounded-xl bg-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tất cả</option>
                <option value="Toàn thời gian">Toàn thời gian</option>
                <option value="Bán thời gian">Bán thời gian</option>
                <option value="Thực tập">Thực tập</option>
                <option value="Freelance">Freelance</option>
              </select>
            </div>

            {/* Cấp bậc */}
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-600">Cấp bậc</label>
              <select
                value={filters.level}
                onChange={(e) => setFilters(f => ({...f, level: e.target.value}))}
                className="w-full p-2.5 border border-gray-200 rounded-xl bg-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tất cả</option>
                <option value="Thực tập">Thực tập</option>
                <option value="Nhân viên">Nhân viên</option>
                <option value="Trưởng phòng">Trưởng phòng</option>
                <option value="Quản lý">Quản lý</option>
                <option value="Phó giám đốc">Phó giám đốc</option>
                <option value="Giám đốc">Giám đốc</option>
              </select>
            </div>

            {/* Mức lương */}
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-600">Lương tối thiểu (triệu)</label>
              <input
                type="number"
                placeholder="Từ..."
                value={filters.minSalary}
                onChange={(e) => setFilters(f => ({...f, minSalary: e.target.value}))}
                className="w-full p-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-600">Lương tối đa (triệu)</label>
              <input
                type="number"
                placeholder="Đến..."
                value={filters.maxSalary}
                onChange={(e) => setFilters(f => ({...f, maxSalary: e.target.value}))}
                className="w-full p-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
            <button
              onClick={handleSearch}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all text-sm"
            >
              Áp dụng bộ lọc
            </button>
          </div>
        </div>
      )}

      {/* === KẾT QUẢ TÌM KIẾM === */}
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-600 font-medium">
          {loading ? (
            'Đang tìm kiếm...'
          ) : (
            <>Tìm thấy <span className="font-bold text-blue-600">{total}</span> kết quả</>
          )}
        </p>
        {(keyword || province || activeFilterCount > 0) && !loading && (
          <button onClick={clearFilters} className="text-sm text-gray-500 hover:text-red-500 font-medium flex items-center gap-1">
            <X size={14} /> Xóa bộ lọc
          </button>
        )}
      </div>

      {/* === DANH SÁCH JOB === */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Đang tìm kiếm cơ hội cho bạn...</p>
        </div>
      ) : jobs.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {jobs.map(job => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>

          {/* === PHÂN TRANG === */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                ← Trước
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                .map((p, idx, arr) => (
                  <React.Fragment key={p}>
                    {idx > 0 && arr[idx - 1] !== p - 1 && (
                      <span className="px-2 text-gray-400">...</span>
                    )}
                    <button
                      onClick={() => handlePageChange(p)}
                      className={`w-10 h-10 rounded-lg text-sm font-bold transition-colors ${
                        p === page
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'border border-gray-200 hover:bg-gray-50 text-gray-600'
                      }`}
                    >
                      {p}
                    </button>
                  </React.Fragment>
                ))
              }

              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
                className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                Sau →
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
          <Briefcase size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium text-lg">Không tìm thấy công việc nào phù hợp</p>
          <p className="text-gray-400 text-sm mt-2">Thử thay đổi từ khóa hoặc bớt bộ lọc</p>
          <button
            onClick={clearFilters}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all"
          >
            Xóa bộ lọc & xem tất cả
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchJobs;
