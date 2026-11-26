import React, { useState, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext';
import { ExternalLink, X, PlusCircle, Check } from 'lucide-react';

const GoogleAuthModal = ({ isOpen, onClose, onSuccess }) => {
    const { backendUrl, setToken, setRole, setUserData, loadUserProfileData } = useContext(AppContext);
    const [loading, setLoading] = useState(false);
    const [customEmail, setCustomEmail] = useState('');
    const [customName, setCustomName] = useState('');
    const [showCustomInput, setShowCustomInput] = useState(false);

    if (!isOpen) return null;

    // Danh sách tài khoản Google gợi ý để test nhanh
    const sampleAccounts = [
        {
            name: "Hoàng Văn Đức",
            email: "hoangduc.tech@gmail.com",
            image: "https://lh3.googleusercontent.com/a/default-user=s96-c",
            googleId: "google_1082348572019"
        },
        {
            name: "Lê Chiến Developer",
            email: "lechien.dev@gmail.com",
            image: "https://lh3.googleusercontent.com/a/default-user=s96-c",
            googleId: "google_1092837465012"
        }
    ];

    const handleSelectAccount = async (account) => {
        setLoading(true);
        try {
            const { data } = await axios.post(`${backendUrl}/api/auth/google-login`, {
                email: account.email,
                name: account.name,
                image: account.image,
                googleId: account.googleId
            });

            if (data.success) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('role', data.role);
                setToken(data.token);
                setRole(data.role);
                setUserData(data.user);
                if (loadUserProfileData) loadUserProfileData();

                toast.success(`Chào mừng ${data.user.name} đăng nhập qua Google!`);
                onSuccess();
                onClose();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            console.error("Lỗi Google Login:", error);
            toast.error(error.response?.data?.message || "Đăng nhập Google thất bại!");
        } finally {
            setLoading(false);
        }
    };

    const handleCustomSubmit = (e) => {
        e.preventDefault();
        if (!customEmail) return toast.warning("Vui lòng nhập địa chỉ email Google!");
        handleSelectAccount({
            email: customEmail,
            name: customName || customEmail.split('@')[0],
            image: "https://lh3.googleusercontent.com/a/default-user=s96-c",
            googleId: `google_custom_${Date.now()}`
        });
    };

    const handlePassportRedirect = () => {
        // Chuyển hướng đến OAuth 2.0 Passport endpoint nếu đã cấu hình GOOGLE_CLIENT_ID
        window.location.href = `${backendUrl}/api/auth/google`;
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
            <div className="relative bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
                {/* Header Google */}
                <div className="p-6 pb-4 text-center border-b border-gray-100">
                    <div className="flex justify-center mb-2">
                        {/* Biểu tượng Google chuẩn */}
                        <svg className="w-9 h-9" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                        </svg>
                    </div>
                    <h2 className="text-lg font-bold text-gray-800">Đăng nhập bằng Google</h2>
                    <p className="text-xs text-gray-500 mt-1">Chọn một tài khoản Google để tiếp tục với <strong className="text-blue-600">BotCV</strong></p>
                </div>

                {/* Danh sách tài khoản */}
                <div className="p-4 space-y-2">
                    {sampleAccounts.map((acc, index) => (
                        <div
                            key={index}
                            onClick={() => !loading && handleSelectAccount(acc)}
                            className="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 border border-transparent hover:border-gray-200 cursor-pointer transition-all active:scale-[0.98]"
                        >
                            <img
                                src={acc.image}
                                alt={acc.name}
                                className="w-10 h-10 rounded-full border border-gray-200 object-cover"
                            />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-gray-800 truncate">{acc.name}</p>
                                <p className="text-xs text-gray-500 truncate">{acc.email}</p>
                            </div>
                        </div>
                    ))}

                    {/* Tùy chọn nhập tài khoản Google khác */}
                    {!showCustomInput ? (
                        <button
                            type="button"
                            onClick={() => setShowCustomInput(true)}
                            className="w-full flex items-center gap-3 p-3 text-left rounded-2xl hover:bg-gray-50 border border-dashed border-gray-200 text-gray-600 transition-all font-medium text-xs"
                        >
                            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                <PlusCircle size={20} />
                            </div>
                            <span>Sử dụng một tài khoản Google khác</span>
                        </button>
                    ) : (
                        <form onSubmit={handleCustomSubmit} className="p-3 bg-gray-50 rounded-2xl space-y-2.5 border border-gray-200 animate-in fade-in duration-150">
                            <input
                                type="text"
                                placeholder="Tên hiển thị (VD: Nguyễn Văn A)"
                                value={customName}
                                onChange={e => setCustomName(e.target.value)}
                                className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl outline-none focus:border-blue-500 font-medium"
                            />
                            <input
                                type="email"
                                placeholder="Địa chỉ email Google (@gmail.com)"
                                value={customEmail}
                                onChange={e => setCustomEmail(e.target.value)}
                                required
                                className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl outline-none focus:border-blue-500 font-medium"
                            />
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl text-xs font-bold transition-all"
                                >
                                    {loading ? "Đang xử lý..." : "Tiếp tục đăng nhập"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowCustomInput(false)}
                                    className="px-3 py-2 bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold hover:bg-gray-300"
                                >
                                    Hủy
                                </button>
                            </div>
                        </form>
                    )}
                </div>

                {/* Footer với tùy chọn Passport Redirect */}
                <div className="p-4 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                    <button
                        type="button"
                        onClick={handlePassportRedirect}
                        className="flex items-center gap-1 text-[11px] text-gray-500 hover:text-blue-600 font-medium hover:underline"
                        title="Chuyển hướng trực tiếp tới trang đăng nhập Google qua Passport OAuth 2.0"
                    >
                        <span>OAuth 2.0 Redirect</span>
                        <ExternalLink size={12} />
                    </button>
                    <span className="text-[10px] text-gray-400">Bảo mật bởi Google</span>
                </div>

                {/* Nút đóng */}
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 w-7 h-7 rounded-full flex items-center justify-center hover:bg-gray-100"
                >
                    <X size={16} />
                </button>
            </div>
        </div>
    );
};

export default GoogleAuthModal;
