import React, { useState, useEffect, useContext } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AppContext } from './context/AppContext'
import Home from "./pages/Home";
import ApplyJob from "./pages/ApplyJob"; 
import Applications from "./pages/Applications"; 
import Navbar from "./components/Navbar";
import JobLogin from './components/JobLogin'
import ProtectedRoute from './components/ProtectedRoute'; 
import RecruiterLogin from './pages/RecruiterLogin'; 
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import SavedJobs from './pages/SavedJobs'; 
import Profile from './pages/Profile'
import ViewProfile from './pages/ViewProfile' 
import Footer from "./components/Footer"; // Import Footer đã có[cite: 24]
import SearchJobs from './pages/SearchJobs'; // IMPORT TRANG TÌM KIẾM
import CVParsingTool from './pages/CVParsingTool'; // IMPORT CÔNG CỤ BÓC TÁCH CV AI

// IMPORT CÁC TRANG CỦA NHÀ TUYỂN DỤNG (RECRUITER)
import Dashboard from './pages/Recuiter/Dashboard';
import DashboardHome from './pages/Recuiter/DashboardHome';
import ViewApplication from './pages/Recuiter/ViewApplication';
import AddJob from './pages/Recuiter/AddJob'; 
import ManageJobs from './pages/Recuiter/ManageJobs';
import CompanyProfile from './pages/Recuiter/CompanyProfile';

// IMPORT CÁC TRANG ADMIN
import AdminHome from './pages/Admin/AdminHome';
import AdminDashBoard from './pages/Admin/AdminDashBoard';
import AdminListAccount from './pages/Admin/AdminListAccount'; 
import AdminListIndustry from './pages/Admin/AdminListIndustry'; 
import AdminListApply from './pages/Admin/AdminListApply'; 

const App = () => {
  const [showLogin, setShowLogin] = useState(false)
  const location = useLocation();
  const { setToken, setRole, loadUserProfileData } = useContext(AppContext);

  // Xử lý callback sau khi đăng nhập mạng xã hội (Google OAuth 2.0 / Facebook)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    const role = params.get('role');
    const auth = params.get('auth');
    const authError = params.get('auth_error');

    if (token && role) {
      localStorage.setItem('token', token);
      localStorage.setItem('role', role);
      setToken(token);
      setRole(role);
      toast.success("Đăng nhập bằng tài khoản Google thành công!");
      // Tự động tải lại hồ sơ người dùng
      if (loadUserProfileData) loadUserProfileData();
      // Làm sạch URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (authError) {
      toast.error("Đăng nhập qua Google không thành công. Vui lòng thử lại!");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [location.search]);

  // Kiểm tra để ẩn Navbar và Footer ở các trang quản trị (Admin & Recruiter)
  const isHiddenLayout = location.pathname.startsWith('/dashboard-admin') || location.pathname.startsWith('/dashboard');

  return (
    <div className='min-h-screen bg-white relative flex flex-col'>
      <ToastContainer position="top-right" autoClose={3000} />
      
      {showLogin && <JobLogin setShowLogin={setShowLogin} />}
      
      {/* Chỉ hiển thị Navbar nếu không phải trang Dashboard[cite: 22] */}
      {!isHiddenLayout && <Navbar setShowLogin={setShowLogin} />}
      
      <div className={`flex-1 ${!isHiddenLayout ? 'container px-4 2xl:px-20 mx-auto' : ''}`}>
        <div className='flex flex-col min-h-screen'>
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/search' element={<SearchJobs />} />
            <Route path='/cv-parsing' element={<CVParsingTool />} />
            <Route path='/apply-job/:id' element={<ApplyJob />} />
            
            {/* Tuyến đường bảo vệ cho Người tìm việc[cite: 22] */}
            <Route path='/applications' element={
              <ProtectedRoute allowedRoles={['user']}>
                <Applications />
              </ProtectedRoute>
            } />

            <Route path='/saved-jobs' element={
              <ProtectedRoute allowedRoles={['user']}>
                <SavedJobs />
              </ProtectedRoute>
            } />

            <Route path='/profile' element={
              <ProtectedRoute allowedRoles={['user']}>
                <ViewProfile />
              </ProtectedRoute>
            } />

            <Route path='/edit-profile' element={
              <ProtectedRoute allowedRoles={['user']}>
                <Profile />
              </ProtectedRoute>
            } />

            <Route path='/recruiter-login' element={<RecruiterLogin />} />

            {/* --- TRANG QUẢN TRỊ NHÀ TUYỂN DỤNG ---[cite: 22] */}
            <Route 
              path='/dashboard' 
              element={
                <ProtectedRoute allowedRoles={['recruiter']}>
                  <Dashboard />
                </ProtectedRoute>
              } 
            >
              <Route index element={<DashboardHome />} />
              <Route path='view-applications' element={<ViewApplication />} />
              <Route path='add-job' element={<AddJob />} /> 
              <Route path='manage-jobs' element={<ManageJobs />} />
              <Route path='company-profile' element={<CompanyProfile />} />
            </Route>

            {/* --- TRANG QUẢN TRỊ (ADMIN) ---[cite: 22] */}
            <Route 
              path='/dashboard-admin' 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminHome />
                </ProtectedRoute>
              } 
            >
              <Route index element={<AdminDashBoard />} />
              <Route path='list-account' element={<AdminListAccount />} />
              <Route path='list-industry' element={<AdminListIndustry />} />
              <Route path='list-apply' element={<AdminListApply />} />
            </Route>

            <Route path='*' element={<div className='py-20 text-center text-gray-400'>404 - Trang không tồn tại</div>} />
          </Routes>
        </div>
      </div>

      {/* Hiển thị Footer ở cuối trang nếu không phải Dashboard[cite: 22] */}
      {!isHiddenLayout && <Footer />}
    </div>
  )
}

export default App