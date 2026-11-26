import { createContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { io } from "socket.io-client";
import { translations } from "../data/translations";

export const AppContext = createContext();

export const AppContextProvider = (props) => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    
    // 1. Khởi tạo state từ localStorage để giữ phiên khi F5
    const [token, setToken] = useState(localStorage.getItem('token') || '');
    const [role, setRole] = useState(localStorage.getItem('role') || ''); 
    const [userData, setUserData] = useState(null);
    const [lang, setLang] = useState(localStorage.getItem('lang') || 'vi');

    const toggleLanguage = () => {
        const nextLang = lang === 'vi' ? 'en' : 'vi';
        setLang(nextLang);
        localStorage.setItem('lang', nextLang);
    };

    const t = translations[lang] || translations.vi;
    
    const [applyCount, setApplyCount] = useState(0);
    const [savedCount, setSavedCount] = useState(0);

    // STATE HỆ THỐNG THÔNG BÁO (NOTIFICATION SYSTEM)
    const [notifications, setNotifications] = useState([]);
    const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

    // 2. Hàm lấy số lượng đơn ứng tuyển (chỉ cho User)
    const fetchApplyCount = async () => {
        if (!token || role !== 'user') {
            setApplyCount(0);
            return;
        }
        try {
            const { data } = await axios.get(backendUrl + '/api/apply/user-applications', {
                headers: { token }
            });
            if (data.success) {
                setApplyCount(data.applications.length);
            }
        } catch (error) {
            console.error("Lỗi lấy số lượng ứng tuyển:", error.message);
        }
    };

    // 3. Hàm lấy số lượng việc làm đã lưu (chỉ cho User)
    const fetchSavedCount = async () => {
        if (!token || role !== 'user') {
            setSavedCount(0);
            return;
        }
        try {
            const { data } = await axios.get(backendUrl + '/api/user/get-saved-jobs', {
                headers: { token }
            });
            if (data.success) {
                setSavedCount(data.savedJobs.length);
            }
        } catch (error) {
            console.error("Lỗi lấy số lượng đã lưu:", error.message);
        }
    };

    // 3.1. HÀM LẤY DANH SÁCH THÔNG BÁO
    const fetchNotifications = async () => {
        if (!token || role !== 'user') {
            setNotifications([]);
            setUnreadNotificationsCount(0);
            return;
        }
        try {
            const { data } = await axios.get(backendUrl + '/api/notifications', {
                headers: { token }
            });
            if (data.success) {
                setNotifications(data.notifications || []);
                setUnreadNotificationsCount(data.unreadCount || 0);
            }
        } catch (error) {
            console.error("Lỗi lấy thông báo:", error.message);
        }
    };

    // 3.2. ĐÁNH DẤU 1 THÔNG BÁO ĐÃ ĐỌC
    const markNotificationAsRead = async (id) => {
        try {
            const { data } = await axios.put(`${backendUrl}/api/notifications/read/${id}`, {}, {
                headers: { token }
            });
            if (data.success) {
                setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
                setUnreadNotificationsCount(data.unreadCount);
            }
        } catch (error) {
            console.error("Lỗi đánh dấu thông báo đã đọc:", error.message);
        }
    };

    // 3.3. ĐÁNH DẤU TẤT CẢ THÔNG BÁO ĐÃ ĐỌC
    const markAllNotificationsAsRead = async () => {
        try {
            const { data } = await axios.put(`${backendUrl}/api/notifications/read-all`, {}, {
                headers: { token }
            });
            if (data.success) {
                setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                setUnreadNotificationsCount(0);
                toast.success("Đã đánh dấu tất cả là đã đọc");
            }
        } catch (error) {
            console.error("Lỗi đánh dấu tất cả đã đọc:", error.message);
        }
    };

    // 3.4. XÓA 1 THÔNG BÁO
    const deleteNotification = async (id) => {
        try {
            const { data } = await axios.delete(`${backendUrl}/api/notifications/${id}`, {
                headers: { token }
            });
            if (data.success) {
                setNotifications(prev => prev.filter(n => n._id !== id));
                setUnreadNotificationsCount(data.unreadCount);
                toast.success("Đã xóa thông báo");
            }
        } catch (error) {
            console.error("Lỗi xóa thông báo:", error.message);
        }
    };

    // 4. QUAN TRỌNG: Hàm nạp lại Profile khi Reload trang
    const loadUserProfileData = async () => {
        if (!token || !role) return;

        try {
            // Xác định đúng đường dẫn API dựa trên Role (Hỗ trợ Admin, User và Recruiter)
            const endpoint = (role === 'admin' || role === 'user') 
                ? '/api/user/get-profile' // API lấy thông tin ứng viên (hoặc admin)
                : '/api/company/profile'; // API lấy thông tin nhà tuyển dụng

            const { data } = await axios.get(backendUrl + endpoint, { 
                headers: { token } 
            });

            if (data.success) {
                // ĐÃ FIX: Nhận diện cả 'user' (từ UserController) và 'userData' (từ companyController)
                setUserData(data.user || data.userData);
            } else {
                logout(); // Nếu token không hợp lệ thì đá ra
            }
        } catch (error) {
            console.error("Lỗi nạp profile:", error.message);
            if (error.response?.status === 401) logout();
        }
    };

    // 5. Hàm Đăng xuất
    const logout = () => {
        setToken('');
        setRole('');
        setUserData(null);
        setApplyCount(0);
        setSavedCount(0);
        setNotifications([]);
        setUnreadNotificationsCount(0);
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        toast.info("Phiên làm việc đã kết thúc");
    };

    // 6. Đồng bộ LocalStorage khi State thay đổi
    useEffect(() => {
        if (token) localStorage.setItem('token', token);
        else localStorage.removeItem('token');
    }, [token]);

    useEffect(() => {
        if (role) localStorage.setItem('role', role);
        else localStorage.removeItem('role');
    }, [role]);

    // 7. Tự động nạp dữ liệu khi khởi chạy hoặc khi có Token/Role mới
    useEffect(() => {
        if (token && role) {
            loadUserProfileData(); // Luôn nạp lại profile để có userData
            
            if (role === 'user') {
                fetchApplyCount();
                fetchSavedCount();
                fetchNotifications();
            }
        }
    }, [token, role]);

    // 8. KẾT NỐI REALTIME SOCKET.IO CHO THÔNG BÁO
    useEffect(() => {
        let socket = null;
        const currentUserId = userData?._id || userData?.id;

        if (token && role === 'user' && currentUserId) {
            socket = io(backendUrl, {
                transports: ['websocket', 'polling']
            });

            socket.on('connect', () => {
                socket.emit('join', currentUserId);
            });

            socket.on('new_notification', (newNoti) => {
                setNotifications(prev => [newNoti, ...prev]);
                setUnreadNotificationsCount(prev => prev + 1);
                toast.info(`🔔 ${newNoti.title}: ${newNoti.message}`, {
                    position: "top-right",
                    autoClose: 6000
                });
            });
        }

        return () => {
            if (socket) {
                socket.disconnect();
            }
        };
    }, [token, role, userData, backendUrl]);

    const value = {
        backendUrl,
        token, setToken,
        role, setRole,
        userData, setUserData,
        lang, setLang, toggleLanguage, t,
        applyCount, setApplyCount,
        savedCount, setSavedCount,
        notifications, setNotifications,
        unreadNotificationsCount, setUnreadNotificationsCount,
        fetchApplyCount,
        fetchSavedCount,
        fetchNotifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        deleteNotification,
        loadUserProfileData,
        logout
    };

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    );
};