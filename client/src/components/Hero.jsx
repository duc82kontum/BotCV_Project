import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, X, ChevronDown, Sparkles, Flame, ArrowRight } from 'lucide-react';
import PopularKeywordsDropdown from './PopularKeywordsDropdown';
import LocationSelectDropdown from './LocationSelectDropdown';
import { AppContext } from '../context/AppContext';

const Hero = () => {
  const { t } = useContext(AppContext);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [showKeywords, setShowKeywords] = useState(false);
  const [showLocations, setShowLocations] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (customKeyword = null, customLocation = null) => {
    setShowKeywords(false);
    setShowLocations(false);
    const searchTitle = customKeyword !== null ? customKeyword : title;
    const searchLocation = customLocation !== null ? customLocation : location;

    const params = new URLSearchParams();
    if (searchTitle.trim()) params.append('keyword', searchTitle.trim());
    if (searchLocation.trim()) params.append('province', searchLocation.trim());
    navigate(`/search?${params.toString()}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const trendingKeywords = [
    'ReactJS', 'NodeJS', 'Java', 'Frontend', 'Tester', 'Kế toán', 'Nhân viên kinh doanh', 'Thực tập sinh'
  ];

  return (
    <div className="relative py-16 md:py-24 text-center rounded-3xl mb-8 shadow-xl">
      {/* Ảnh nền & Lớp phủ Gradient (đặt trong overflow-hidden riêng để không cắt dropdown tìm kiếm) */}
      <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
        <img
          src="https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1600&q=80"
          alt="BotCV Career Background"
          className="w-full h-full object-cover object-center scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-br from-slate-900/85 via-blue-950/80 to-indigo-950/85" />
        {/* Ambient decorative glow */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl translate-y-1/2"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4">
        {/* Badge TopCV Style */}
        <div className="inline-flex items-center gap-2 bg-white/15 text-blue-100 px-4 py-1.5 rounded-full text-xs font-bold mb-5 shadow-xs border border-white/25 backdrop-blur-md">
          <Sparkles size={14} className="text-cyan-300 animate-pulse" />
          <span>{t.hero.badge}</span>
        </div>

        {/* Headline */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight mb-4 drop-shadow-sm">
          {t.hero.titlePart1} <br className="hidden sm:inline" />
          <span className="bg-linear-to-r from-cyan-300 via-blue-300 to-purple-300 bg-clip-text text-transparent">
          {t.hero.titleHighlight}
        </span> {t.hero.titlePart2}
      </h1>

      <p className="text-gray-200 max-w-2xl mx-auto mb-10 text-sm sm:text-base md:text-lg font-medium leading-relaxed">
        {t.hero.subtitle}
      </p>

      {/* Thanh tìm kiếm phong cách TopCV */}
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row bg-white shadow-2xl shadow-blue-500/10 rounded-2xl md:rounded-3xl p-2.5 gap-2 border border-gray-100 relative">

          {/* Input tìm tên job & từ khóa */}
          <div className="flex-1 flex items-center px-4 py-1 border-b md:border-b-0 md:border-r border-gray-100 relative">
            <Search className="text-blue-600 mr-3 shrink-0" size={20} />
            <input
              type="text"
              placeholder={t.hero.keywordPlaceholder}
              className="w-full py-3 outline-none text-gray-800 bg-transparent text-sm md:text-base font-medium placeholder-gray-400"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={() => { setShowKeywords(true); setShowLocations(false); }}
              onClick={() => { setShowKeywords(true); setShowLocations(false); }}
              onKeyDown={handleKeyDown}
            />
            {title && (
              <button
                type="button"
                onClick={() => setTitle('')}
                className="text-gray-400 hover:text-gray-600 p-1 mr-1 shrink-0 transition-colors"
              >
                <X size={16} />
              </button>
            )}

            {/* Dropdown từ khóa phổ biến */}
            <PopularKeywordsDropdown
              isOpen={showKeywords}
              onClose={() => setShowKeywords(false)}
              onSelectKeyword={(kw) => {
                setTitle(kw);
                setShowKeywords(false);
              }}
              currentKeyword={title}
            />
          </div>

          {/* Input chọn địa điểm TopCV style */}
          <div
            className="flex-1 flex items-center px-4 py-1 relative cursor-pointer"
            onClick={() => { setShowLocations(true); setShowKeywords(false); }}
          >
            <MapPin className="text-red-500 mr-3 shrink-0" size={20} />
            <input
              type="text"
              readOnly
              placeholder={t.hero.locationPlaceholder}
              className="w-full py-3 outline-none text-gray-800 bg-transparent cursor-pointer text-sm md:text-base font-medium select-none truncate placeholder-gray-400"
              value={location}
            />
            <div className="flex items-center gap-1 shrink-0">
              {location && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLocation('');
                  }}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <X size={16} />
                </button>
              )}
              <ChevronDown size={16} className={`text-gray-400 transition-transform duration-200 ${showLocations ? 'rotate-180' : ''}`} />
            </div>

            {/* Dropdown danh sách địa điểm 2 cột TopCV */}
            <LocationSelectDropdown
              isOpen={showLocations}
              onClose={() => setShowLocations(false)}
              selectedLocation={location}
              onApply={(locStr) => {
                setLocation(locStr);
                setShowLocations(false);
              }}
            />
          </div>

          {/* Nút tìm kiếm */}
          <button
            onClick={() => handleSearch()}
            className="bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3.5 rounded-xl md:rounded-2xl font-bold transition-all shadow-md shadow-blue-500/20 active:scale-95 shrink-0 flex items-center justify-center gap-2 text-sm md:text-base"
          >
            <Search size={18} />
            <span>{t.hero.searchBtn}</span>
          </button>
        </div>

        {/* Gợi ý từ khóa thịnh hành */}
        <div className="flex items-center flex-wrap gap-2 mt-5 text-xs justify-center text-gray-200">
          <span className="flex items-center gap-1 font-bold text-white">
            <Flame size={14} className="text-orange-400" />
            {t.hero.trendingLabel}
          </span>
          {trendingKeywords.map((kw, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setTitle(kw);
                handleSearch(kw);
              }}
              className="bg-white/15 hover:bg-white/25 text-white border border-white/25 px-3 py-1 rounded-full font-medium transition-all backdrop-blur-xs cursor-pointer active:scale-95"
            >
              {kw}
            </button>
          ))}
        </div>
      </div>
    </div>
    </div >
  );
};

export default Hero;
