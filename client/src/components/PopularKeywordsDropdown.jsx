import React, { useEffect, useRef, useState } from 'react';
import { Flame, Clock, Trash2, TrendingUp, Search } from 'lucide-react';
import { POPULAR_KEYWORDS } from '../data/popularKeywords';

const RECENT_KEY = 'botcv_recent_searches';

const PopularKeywordsDropdown = ({ isOpen, onClose, onSelectKeyword, currentKeyword = '' }) => {
  const dropdownRef = useRef(null);
  const [recentSearches, setRecentSearches] = useState([]);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      if (saved) {
        setRecentSearches(JSON.parse(saved).slice(0, 6));
      }
    } catch (err) {
      console.error(err);
    }
  }, [isOpen]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  const clearHistory = (e) => {
    e.stopPropagation();
    try {
      localStorage.removeItem(RECENT_KEY);
      setRecentSearches([]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelect = (keyword) => {
    // Lưu vào recent searches
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      let list = saved ? JSON.parse(saved) : [];
      list = [keyword, ...list.filter(k => k.toLowerCase() !== keyword.toLowerCase())].slice(0, 8);
      localStorage.setItem(RECENT_KEY, JSON.stringify(list));
      setRecentSearches(list);
    } catch (err) {}

    onSelectKeyword(keyword);
    onClose();
  };

  if (!isOpen) return null;

  // Lọc theo currentKeyword nếu có
  const filteredKeywords = currentKeyword.trim()
    ? POPULAR_KEYWORDS.filter(k => k.label.toLowerCase().includes(currentKeyword.toLowerCase()))
    : POPULAR_KEYWORDS;

  return (
    <div
      ref={dropdownRef}
      className="absolute top-full left-0 mt-2 w-full min-w-[320px] md:min-w-[440px] bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 z-50 animate-fadeIn text-left"
    >
      {/* Lịch sử tìm kiếm gần đây (nếu có) */}
      {recentSearches.length > 0 && !currentKeyword.trim() && (
        <div className="mb-4 pb-3 border-b border-gray-100">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Clock size={13} className="text-gray-400" /> Tìm kiếm gần đây
            </span>
            <button
              type="button"
              onClick={clearHistory}
              className="text-[11px] text-gray-400 hover:text-red-500 flex items-center gap-1 transition-colors"
            >
              <Trash2 size={12} /> Xóa lịch sử
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelect(item)}
                className="inline-flex items-center gap-1.5 text-xs text-gray-700 bg-gray-50 hover:bg-blue-50 hover:text-blue-600 px-3 py-1.5 rounded-lg border border-gray-200 transition-colors"
              >
                <Search size={11} className="text-gray-400" />
                {item}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Từ khóa phổ biến / Gợi ý */}
      <div>
        <div className="flex items-center gap-1.5 mb-2.5">
          <Flame size={15} className="text-orange-500 animate-pulse" />
          <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">
            {currentKeyword.trim() ? "Từ khóa gợi ý liên quan" : "Từ khóa tìm kiếm phổ biến"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {filteredKeywords.slice(0, 14).map((kw, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelect(kw.label)}
              className={`inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                kw.hot
                  ? "bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200/60"
                  : "bg-gray-50 text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-100"
              }`}
            >
              {kw.hot && <TrendingUp size={11} className="text-orange-500" />}
              {kw.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PopularKeywordsDropdown;
