import React, { useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { Sparkles, Globe } from 'lucide-react'
import NotificationDropdown from './NotificationDropdown'

const Navbar = ({ setShowLogin }) => {
  const navigate = useNavigate()

  // Lấy các dữ liệu cần thiết từ Context
  const { backendUrl, token, userData, role, logout, applyCount, savedCount, lang, toggleLanguage, t } = useContext(AppContext)
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    setImgError(false)
  }, [userData?.image, userData?.profile?.logo, userData?.profile?.image])

  // Lấy URL ảnh đại diện nếu có
  const getAvatarUrl = () => {
    const rawPath = userData?.image || userData?.profile?.logo || userData?.profile?.image;
    if (!rawPath || typeof rawPath !== 'string' || rawPath.trim() === '') return null;
    if (rawPath.startsWith('http')) return rawPath;
    if (rawPath.includes('C:')) return null;
    const cleanPath = rawPath.replace(/\\/g, '/');
    return cleanPath.startsWith('/') ? `${backendUrl}${cleanPath}` : `${backendUrl}/${cleanPath}`;
  };

  const avatarUrl = getAvatarUrl();

  // Hàm lấy chữ cái đầu tiên của tên người dùng
  const getUserInitial = () => {
    if (userData && userData.fullName) {
      return userData.fullName.charAt(0).toUpperCase();
    }
    if (userData && userData.name) {
      return userData.name.charAt(0).toUpperCase();
    }
    if (role === 'admin') return 'A'; // Phân biệt riêng chữ A cho Admin nếu không có tên
    return 'U';
  };

  return (
    <div className='shadow py-4 bg-white sticky top-0 z-50'>
      <div className='container px-4 2xl:px-20 mx-auto flex justify-between items-center'>

        {/* Logo */}
        <div className="flex items-center gap-6">
          <h1
            onClick={() => navigate('/')}
            className='text-2xl font-bold text-blue-600 cursor-pointer tracking-tighter'
          >
            Bot<span className='text-gray-800'>CV</span>
          </h1>

          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={() => navigate('/search')}
              className="text-xs font-bold text-gray-700 hover:text-blue-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-50"
            >
              {t.nav.jobs}
            </button>

            {/* Công cụ AI Bóc tách CV */}
            <button
              onClick={() => navigate('/cv-parsing')}
              className='flex items-center gap-1.5 bg-linear-to-r from-purple-50 to-blue-50 text-purple-700 hover:from-purple-100 hover:to-blue-100 border border-purple-200/80 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-xs'
            >
              <Sparkles size={14} className="text-purple-600 animate-pulse" />
              <span>{t.nav.aiParsing}</span>
            </button>
          </div>
        </div>

          <div className='flex items-center gap-3 sm:gap-4'>
            {/* Nút chuyển đổi ngôn ngữ VI / EN */}
            <button
              type="button"
              onClick={toggleLanguage}
              title={lang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-200 bg-gray-50 hover:bg-blue-50 hover:border-blue-300 text-xs font-bold text-gray-700 hover:text-blue-700 transition-all cursor-pointer shadow-2xs active:scale-95"
            >
              <Globe size={14} className="text-blue-600" />
              <span>{lang === 'vi' ? 'VI' : 'EN'}</span>
            </button>

            {/* PHẦN LOGIC HIỂN THỊ KHI ĐÃ ĐĂNG NHẬP (Nhận diện đủ token và userData) */}
            {token && userData ? (
              <div className='flex items-center gap-4'>

                {/* 1. NÚT ĐIỀU HƯỚNG NHANH THEO ROLE */}
                {role === 'recruiter' && (
                  <button
                    onClick={() => navigate('/dashboard')}
                    className='hidden md:block bg-blue-50 text-blue-600 px-5 py-2 rounded-full text-sm font-bold hover:bg-blue-100 transition-all border border-blue-100'
                  >
                    {t.nav.recruiterManage}
                  </button>
                )}

                {role === 'admin' && (
                  <button
                    onClick={() => navigate('/dashboard-admin')}
                    className='hidden md:block bg-purple-50 text-purple-600 px-5 py-2 rounded-full text-sm font-bold hover:bg-purple-100 transition-all border border-purple-100'
                  >
                    {t.nav.adminManage}
                  </button>
                )}

                {/* 2. MENU ĐIỀU HƯỚNG CHO USER */}
                {role === 'user' && (
                  <div className='hidden lg:flex items-center gap-6 mr-2'>
                    <p onClick={() => navigate('/applications')} className='text-gray-600 cursor-pointer hover:text-blue-600 text-sm font-medium'>
                      {t.nav.applied} ({applyCount || 0})
                    </p>
                    <p onClick={() => navigate('/saved-jobs')} className='text-gray-600 cursor-pointer hover:text-blue-600 text-sm font-medium'>
                      {t.nav.saved} ({savedCount || 0})
                    </p>
                  </div>
                )}

                {/* ICON CHUÔNG THÔNG BÁO CHO USER (NOTIFICATION SYSTEM) */}
                {role === 'user' && <NotificationDropdown />}

                {/* 3. AVATAR & DROPDOWN MENU CHUNG */}
                <div className='group relative flex items-center gap-2 cursor-pointer'>
                  {avatarUrl && !imgError ? (
                    <img
                      src={avatarUrl}
                      alt={userData.fullName || userData.name || 'Avatar'}
                      onError={() => setImgError(true)}
                      className='w-9 h-9 rounded-full object-cover border-2 border-blue-100 shadow-sm'
                    />
                  ) : (
                    <div className='w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm'>
                      {getUserInitial()}
                    </div>
                  )}

                  <div className='hidden sm:block'>
                    <p className='text-[10px] text-gray-400 font-bold leading-none uppercase'>{role}</p>
                    <p className='text-xs font-bold text-gray-700 truncate max-w-[100px]'>
                      {userData.fullName || userData.name || (role === 'admin' ? 'Admin' : t.nav.account)}
                    </p>
                  </div>

                  {/* Dropdown Box */}
                  <div className='absolute top-full right-0 pt-3 hidden group-hover:block z-50'>
                    <div className='bg-white shadow-2xl rounded-xl border border-gray-100 overflow-hidden min-w-[200px]'>

                      {/* Mục menu riêng cho từng Role */}
                      {role === 'recruiter' && (
                        <p onClick={() => navigate('/dashboard')} className='px-4 py-3 hover:bg-blue-50 text-gray-700 cursor-pointer text-sm font-medium border-b border-gray-50'>
                          {t.nav.dashboard}
                        </p>
                      )}

                      {role === 'admin' && (
                        <p onClick={() => navigate('/dashboard-admin')} className='px-4 py-3 hover:bg-purple-50 text-gray-700 cursor-pointer text-sm font-medium border-b border-gray-50'>
                          {t.nav.adminDashboard}
                        </p>
                      )}

                      {role === 'user' && (
                        <>
                          <p onClick={() => navigate('/profile')} className='px-4 py-3 hover:bg-blue-50 text-gray-700 cursor-pointer text-sm font-medium border-b border-gray-50'>
                            {t.nav.profile}
                          </p>
                          <p onClick={() => navigate('/edit-profile')} className='px-4 py-3 hover:bg-blue-50 text-gray-700 cursor-pointer text-sm font-medium border-b border-gray-50'>
                            {t.nav.editProfile}
                          </p>
                        </>
                      )}

                      {/* Nút đăng xuất chung */}
                      <p
                        onClick={logout}
                        className='px-4 py-3 hover:bg-red-50 text-red-600 cursor-pointer text-sm font-bold transition-colors flex items-center gap-2'
                      >
                        {t.nav.logout}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* PHẦN LOGIC KHI CHƯA ĐĂNG NHẬP */
              <div className='flex items-center gap-2'>
                <p
                  onClick={() => navigate('/recruiter-login')}
                  className='hidden md:block text-gray-600 cursor-pointer hover:text-blue-600 text-sm font-medium mr-2'
                >
                  {t.nav.recruiter}
                </p>
                <button
                  onClick={() => setShowLogin(true)}
                  className='bg-blue-600 text-white px-6 sm:px-8 py-2 rounded-full hover:bg-blue-700 transition-all font-bold shadow-md active:scale-95 text-sm'
                >
                  {t.nav.login}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      )
}

      export default Navbar