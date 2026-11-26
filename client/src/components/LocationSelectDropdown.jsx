import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, ChevronRight, X, Check } from 'lucide-react';
import { VIETNAM_LOCATIONS } from '../data/vietnamLocations';

const LocationSelectDropdown = ({ isOpen, onClose, selectedLocation = '', onApply }) => {
  const dropdownRef = useRef(null);

  // Chế độ tìm theo: 'old' (Tỉnh, Quận/huyện) | 'new' (Tỉnh, Phường/xã)
  const [searchMode, setSearchMode] = useState('old');

  // Input tìm kiếm riêng cho cột tỉnh và cột quận/huyện
  const [provinceSearch, setProvinceSearch] = useState('');
  const [districtSearch, setDistrictSearch] = useState('');

  // Tỉnh hiện đang được focus để xem danh sách quận bên phải
  const [activeProvinceName, setActiveProvinceName] = useState('Hồ Chí Minh');

  // Trạng thái các mục đã chọn:
  // Cấu trúc: { [tên_tỉnh]: { all: boolean, districts: string[] } }
  const [selectedMap, setSelectedMap] = useState({});

  // Khởi tạo state từ `selectedLocation` prop truyền vào
  useEffect(() => {
    if (selectedLocation && selectedLocation.trim()) {
      const locStr = selectedLocation.trim();
      // Tìm xem có khớp tên tỉnh nào không
      const matchedProv = VIETNAM_LOCATIONS.find(
        p => p.name.toLowerCase() === locStr.toLowerCase() || locStr.toLowerCase().includes(p.name.toLowerCase())
      );
      if (matchedProv) {
        setActiveProvinceName(matchedProv.name);
        // Kiểm tra xem có chứa tên quận cụ thể không
        const matchedDist = matchedProv.districts.filter(d => locStr.toLowerCase().includes(d.toLowerCase()));
        if (matchedDist.length > 0) {
          setSelectedMap({
            [matchedProv.name]: { all: false, districts: matchedDist }
          });
        } else {
          setSelectedMap({
            [matchedProv.name]: { all: true, districts: [...matchedProv.districts] }
          });
        }
      }
    }
  }, [selectedLocation, isOpen]);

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

  // Danh sách tỉnh được lọc theo input tìm kiếm
  const filteredProvinces = useMemo(() => {
    if (!provinceSearch.trim()) return VIETNAM_LOCATIONS;
    return VIETNAM_LOCATIONS.filter(p =>
      p.name.toLowerCase().includes(provinceSearch.toLowerCase().trim())
    );
  }, [provinceSearch]);

  // Tỉnh hiện tại
  const currentProvince = useMemo(() => {
    return VIETNAM_LOCATIONS.find(p => p.name === activeProvinceName) || VIETNAM_LOCATIONS[0];
  }, [activeProvinceName]);

  // Danh sách quận/huyện của tỉnh hiện tại được lọc
  const filteredDistricts = useMemo(() => {
    if (!currentProvince) return [];
    if (!districtSearch.trim()) return currentProvince.districts;
    return currentProvince.districts.filter(d =>
      d.toLowerCase().includes(districtSearch.toLowerCase().trim())
    );
  }, [currentProvince, districtSearch]);

  // Kiểm tra xem tỉnh có đang được chọn toàn bộ không
  const isProvinceAllSelected = (provinceName) => {
    return selectedMap[provinceName]?.all === true;
  };

  // Kiểm tra xem tỉnh có chọn mục nào không (dù 1 quận hay tất cả)
  const isProvincePartiallySelected = (provinceName) => {
    const pData = selectedMap[provinceName];
    if (!pData) return false;
    return pData.all || (pData.districts && pData.districts.length > 0);
  };

  // Kiểm tra xem một quận cụ thể có được chọn không
  const isDistrictSelected = (provinceName, districtName) => {
    const pData = selectedMap[provinceName];
    if (!pData) return false;
    if (pData.all) return true;
    return pData.districts?.includes(districtName);
  };

  // Toggle chọn toàn bộ một tỉnh
  const toggleSelectProvinceAll = (provinceName, e) => {
    e?.stopPropagation();
    const targetProv = VIETNAM_LOCATIONS.find(p => p.name === provinceName);
    if (!targetProv) return;

    setSelectedMap(prev => {
      const isCurrentlyAll = prev[provinceName]?.all;
      if (isCurrentlyAll) {
        // Bỏ chọn tỉnh này
        const next = { ...prev };
        delete next[provinceName];
        return next;
      } else {
        // Chọn tất cả quận của tỉnh này
        return {
          ...prev,
          [provinceName]: {
            all: true,
            districts: [...targetProv.districts]
          }
        };
      }
    });
  };

  // Toggle chọn một quận cụ thể
  const toggleDistrict = (districtName) => {
    const provName = currentProvince.name;
    const allDistricts = currentProvince.districts;

    setSelectedMap(prev => {
      const pData = prev[provName] || { all: false, districts: [] };
      let newDistricts = [...(pData.districts || [])];

      if (pData.all) {
        // Đang chọn tất cả mà click bỏ 1 quận
        newDistricts = allDistricts.filter(d => d !== districtName);
        return {
          ...prev,
          [provName]: {
            all: false,
            districts: newDistricts
          }
        };
      }

      if (newDistricts.includes(districtName)) {
        newDistricts = newDistricts.filter(d => d !== districtName);
      } else {
        newDistricts.push(districtName);
      }

      // Nếu đã chọn đủ tất cả quận thì chuyển sang all: true
      const isAll = newDistricts.length === allDistricts.length;
      if (newDistricts.length === 0) {
        const next = { ...prev };
        delete next[provName];
        return next;
      }

      return {
        ...prev,
        [provName]: {
          all: isAll,
          districts: newDistricts
        }
      };
    });
  };

  // Nút "Bỏ chọn tất cả"
  const handleClearAll = () => {
    setSelectedMap({});
  };

  // Nút "Áp dụng"
  const handleApply = () => {
    const selectedProvinces = Object.keys(selectedMap);

    if (selectedProvinces.length === 0) {
      onApply('');
      onClose();
      return;
    }

    // Tạo chuỗi hiển thị
    const summaryParts = [];
    selectedProvinces.forEach(pName => {
      const pData = selectedMap[pName];
      if (pData.all) {
        summaryParts.push(pName);
      } else if (pData.districts && pData.districts.length > 0) {
        if (pData.districts.length === 1) {
          summaryParts.push(`${pData.districts[0]}, ${pName}`);
        } else {
          summaryParts.push(`${pData.districts.slice(0, 2).join(', ')} (${pName})`);
        }
      }
    });

    const resultString = summaryParts.join('; ') || selectedProvinces[0];
    onApply(resultString);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute top-full left-0 md:left-auto md:right-0 mt-2 w-full sm:w-[580px] md:w-[640px] bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 animate-fadeIn text-left overflow-hidden flex flex-col"
      style={{ maxHeight: '520px' }}
    >
      {/* 1. HEADER (Lựa chọn hình thức tìm theo) */}
      <div className="p-3.5 bg-gray-50/80 border-b border-gray-100 flex flex-wrap items-center gap-4 text-xs font-medium text-gray-700">
        <span className="font-bold text-gray-600">Tìm theo:</span>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="radio"
            name="searchMode"
            checked={searchMode === 'old'}
            onChange={() => setSearchMode('old')}
            className="accent-blue-600 cursor-pointer"
          />
          <span className={searchMode === 'old' ? 'font-bold text-blue-600' : ''}>Tỉnh, Quận/huyện cũ</span>
        </label>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="radio"
            name="searchMode"
            checked={searchMode === 'new'}
            onChange={() => setSearchMode('new')}
            className="accent-blue-600 cursor-pointer"
          />
          <span className={searchMode === 'new' ? 'font-bold text-blue-600' : ''}>Tỉnh, Phường/xã sau 1/7/2025</span>
          <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded font-bold">Mới</span>
        </label>
      </div>

      {/* 2. BODY 2 CỘT (Tỉnh/Thành phố & Quận/Huyện) */}
      <div className="grid grid-cols-2 divide-x divide-gray-100 flex-1 overflow-hidden h-[360px]">
        {/* CỘT TRÁI: TỈNH / THÀNH PHỐ */}
        <div className="flex flex-col h-full bg-white">
          {/* Input tìm tỉnh */}
          <div className="p-2.5 border-b border-gray-100">
            <div className="flex items-center px-2.5 py-1.5 bg-gray-50 rounded-lg border border-gray-200">
              <Search size={14} className="text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Nhập Tỉnh/Thành phố"
                value={provinceSearch}
                onChange={(e) => setProvinceSearch(e.target.value)}
                className="w-full text-xs outline-none bg-transparent text-gray-700"
              />
              {provinceSearch && (
                <button type="button" onClick={() => setProvinceSearch('')} className="text-gray-400 hover:text-gray-600">
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Danh sách tỉnh */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            {filteredProvinces.map((prov) => {
              const isActive = prov.name === activeProvinceName;
              const isAll = isProvinceAllSelected(prov.name);
              const isPart = isProvincePartiallySelected(prov.name);

              return (
                <div
                  key={prov.name}
                  onClick={() => setActiveProvinceName(prov.name)}
                  className={`flex items-center justify-between px-3.5 py-2.5 text-xs cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-blue-50/70 text-blue-700 font-semibold'
                      : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={isPart}
                      onChange={(e) => toggleSelectProvinceAll(prov.name, e)}
                      onClick={(e) => e.stopPropagation()}
                      className="accent-blue-600 w-3.5 h-3.5 rounded cursor-pointer shrink-0"
                    />
                    <span className="truncate">{prov.name}</span>
                    {isAll && (
                      <span className="text-[10px] text-blue-600 font-bold shrink-0">Tất cả</span>
                    )}
                  </div>
                  <ChevronRight size={14} className={isActive ? 'text-blue-600' : 'text-gray-300'} />
                </div>
              );
            })}
          </div>
        </div>

        {/* CỘT PHẢI: PHƯỜNG / XÃ / QUẬN / HUYỆN */}
        <div className="flex flex-col h-full bg-white">
          {/* Input tìm quận/huyện */}
          <div className="p-2.5 border-b border-gray-100">
            <div className="flex items-center px-2.5 py-1.5 bg-gray-50 rounded-lg border border-gray-200">
              <Search size={14} className="text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Nhập Phường/Xã/Quận/Huyện"
                value={districtSearch}
                onChange={(e) => setDistrictSearch(e.target.value)}
                className="w-full text-xs outline-none bg-transparent text-gray-700"
              />
              {districtSearch && (
                <button type="button" onClick={() => setDistrictSearch('')} className="text-gray-400 hover:text-gray-600">
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Danh sách quận/huyện của tỉnh đang chọn */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            {/* Lựa chọn "Tất cả" quận huyện */}
            {!districtSearch && (
              <label
                onClick={(e) => toggleSelectProvinceAll(currentProvince.name, e)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 text-xs cursor-pointer hover:bg-gray-50 font-bold text-gray-800"
              >
                <input
                  type="checkbox"
                  checked={isProvinceAllSelected(currentProvince.name)}
                  readOnly
                  className="accent-blue-600 w-3.5 h-3.5 rounded cursor-pointer shrink-0"
                />
                <span>Tất cả ({currentProvince.name})</span>
              </label>
            )}

            {filteredDistricts.length > 0 ? (
              filteredDistricts.map((district) => {
                const checked = isDistrictSelected(currentProvince.name, district);
                return (
                  <label
                    key={district}
                    onClick={() => toggleDistrict(district)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'bg-blue-50/40 text-blue-700 font-medium'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      readOnly
                      className="accent-blue-600 w-3.5 h-3.5 rounded cursor-pointer shrink-0"
                    />
                    <span>{district}</span>
                  </label>
                );
              })
            ) : (
              <div className="p-4 text-center text-xs text-gray-400 italic">
                Không tìm thấy quận/huyện phù hợp
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. FOOTER (Bỏ chọn tất cả & Áp dụng) */}
      <div className="p-3 bg-gray-50/90 border-t border-gray-100 flex items-center justify-between">
        <button
          type="button"
          onClick={handleClearAll}
          className="text-xs text-gray-500 hover:text-red-500 font-semibold transition-colors"
        >
          Bỏ chọn tất cả
        </button>

        <button
          type="button"
          onClick={handleApply}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-6 py-2 rounded-xl font-bold transition-all shadow-md active:scale-95 flex items-center gap-1.5"
        >
          <Check size={14} /> Áp dụng
        </button>
      </div>
    </div>
  );
};

export default LocationSelectDropdown;
