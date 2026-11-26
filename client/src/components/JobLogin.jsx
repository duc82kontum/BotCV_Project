import React, { useContext, useState } from 'react'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { KeyRound, Mail, Lock, User, Phone, CheckCircle, ArrowLeft } from 'lucide-react'
import GoogleAuthModal from './GoogleAuthModal'

const JobLogin = ({ setShowLogin }) => {
    // States: 'Đăng nhập' | 'Đăng ký' | 'Quên mật khẩu' | 'Đặt lại mật khẩu'
    const [state, setState] = useState('Đăng nhập')
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [phone, setPhone] = useState('')

    // States cho Quên / Đặt lại mật khẩu
    const [otp, setOtp] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [receivedOtp, setReceivedOtp] = useState('')
    const [loading, setLoading] = useState(false)

    // State cho Modal Đăng nhập Google
    const [showGoogleModal, setShowGoogleModal] = useState(false)

    const { backendUrl, setToken, setRole, setUserData } = useContext(AppContext)

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        setLoading(true)

        try {
            if (state === "Đăng ký") {
                const { data } = await axios.post(backendUrl + '/api/user/register', { name, email, password, phone })
                
                if (data.success) {
                    setToken(data.token)
                    setRole(data.role)
                    setUserData(data.user)

                    localStorage.setItem('token', data.token)
                    localStorage.setItem('role', data.role)

                    setShowLogin(false)
                    toast.success("Đăng ký tài khoản thành công!")
                } else {
                    toast.error(data.message)
                }
            } else if (state === "Đăng nhập") {
                const { data } = await axios.post(backendUrl + '/api/user/login', { email, password })
                
                if (data.success) {
                    setToken(data.token)
                    setRole(data.role)
                    setUserData(data.user)

                    localStorage.setItem('token', data.token)
                    localStorage.setItem('role', data.role)

                    setShowLogin(false)
                    toast.success("Chào mừng bạn quay lại!")
                } else {
                    toast.error(data.message)
                }
            } else if (state === "Quên mật khẩu") {
                // Gửi yêu cầu mã OTP
                const { data } = await axios.post(backendUrl + '/api/user/forgot-password', { email })

                if (data.success) {
                    setReceivedOtp(data.otp)
                    setOtp(data.otp) // Tự động điền OTP demo để tiện test
                    setState('Đặt lại mật khẩu')
                    toast.success("Mã OTP xác thực đã được tạo!")
                } else {
                    toast.error(data.message)
                }
            } else if (state === "Đặt lại mật khẩu") {
                // Xác thực OTP và đặt mật khẩu mới
                if (newPassword !== confirmPassword) {
                    setLoading(false)
                    return toast.error("Mật khẩu xác nhận không khớp!")
                }

                const { data } = await axios.post(backendUrl + '/api/user/reset-password', {
                    email,
                    otp,
                    newPassword
                })

                if (data.success) {
                    toast.success("Đặt lại mật khẩu thành công! Vui lòng đăng nhập.")
                    setState('Đăng nhập')
                    setPassword('')
                    setNewPassword('')
                    setConfirmPassword('')
                    setOtp('')
                    setReceivedOtp('')
                } else {
                    toast.error(data.message)
                }
            }
        } catch (error) {
            console.error("Lỗi xác thực:", error)
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <form onSubmit={onSubmitHandler} className="relative bg-white p-8 sm:p-10 rounded-3xl shadow-2xl w-full max-w-md border border-gray-100 animate-in fade-in zoom-in duration-200">
                {/* Nút quay lại (khi ở chế độ Quên hoặc Đặt lại mật khẩu) */}
                {(state === 'Quên mật khẩu' || state === 'Đặt lại mật khẩu') && (
                    <button
                        type="button"
                        onClick={() => setState('Đăng nhập')}
                        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-600 mb-4 transition-colors font-semibold"
                    >
                        <ArrowLeft size={16} /> Quay lại đăng nhập
                    </button>
                )}

                <h1 className="text-2xl font-black text-center mb-1 text-gray-800 tracking-tight">{state}</h1>
                <p className="text-gray-500 text-center mb-6 text-xs font-medium">
                    {state === 'Đăng nhập' && "Chào mừng ứng viên quay trở lại BotCV"}
                    {state === 'Đăng ký' && "Tạo tài khoản ứng viên để bắt đầu tìm việc ngay"}
                    {state === 'Quên mật khẩu' && "Nhập email của bạn để nhận mã OTP khôi phục"}
                    {state === 'Đặt lại mật khẩu' && "Nhập mã OTP và tạo mật khẩu mới cho tài khoản"}
                </p>

                {/* Banner hiển thị mã OTP demo cho người dùng test nhanh */}
                {state === 'Đặt lại mật khẩu' && receivedOtp && (
                    <div className="mb-5 p-3.5 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-between text-xs text-blue-900">
                        <div>
                            <span className="font-medium text-gray-600 block">Mã xác thực OTP của bạn:</span>
                            <span className="font-mono font-black text-blue-600 text-lg tracking-widest">{receivedOtp}</span>
                        </div>
                        <span className="bg-blue-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                            15 phút
                        </span>
                    </div>
                )}
                
                <div className="flex flex-col gap-3.5">
                    {/* HỌ VÀ TÊN (Chỉ ở Đăng ký) */}
                    {state === 'Đăng ký' && (
                        <div className="relative">
                            <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input 
                                onChange={e => setName(e.target.value)} value={name}
                                className="w-full border border-gray-200 pl-11 pr-4 py-3 rounded-xl outline-none focus:border-blue-500 text-sm font-medium transition-all" 
                                type="text" placeholder="Họ và tên của bạn" required 
                            />
                        </div>
                    )}
                    
                    {/* EMAIL (Hiển thị ở tất cả các trạng thái) */}
                    <div className="relative">
                        <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                            onChange={e => setEmail(e.target.value)} value={email}
                            disabled={state === 'Đặt lại mật khẩu'}
                            className={`w-full border border-gray-200 pl-11 pr-4 py-3 rounded-xl outline-none focus:border-blue-500 text-sm font-medium transition-all ${state === 'Đặt lại mật khẩu' ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : ''}`}
                            type="email" placeholder="Địa chỉ email" required 
                        />
                    </div>
                    
                    {/* MẬT KHẨU (Đăng nhập & Đăng ký) */}
                    {(state === 'Đăng nhập' || state === 'Đăng ký') && (
                        <div>
                            <div className="relative">
                                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input 
                                    onChange={e => setPassword(e.target.value)} value={password}
                                    className="w-full border border-gray-200 pl-11 pr-4 py-3 rounded-xl outline-none focus:border-blue-500 text-sm font-medium transition-all" 
                                    type="password" placeholder="Mật khẩu" required 
                                />
                            </div>
                            {state === 'Đăng nhập' && (
                                <div className="text-right mt-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setState('Quên mật khẩu')}
                                        className="text-xs text-blue-600 hover:text-blue-800 font-bold hover:underline"
                                    >
                                        Quên mật khẩu?
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* SỐ ĐIỆN THOẠI (Chỉ ở Đăng ký) */}
                    {state === 'Đăng ký' && (
                        <div className="relative">
                            <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input 
                                onChange={e => setPhone(e.target.value)} value={phone}
                                className="w-full border border-gray-200 pl-11 pr-4 py-3 rounded-xl outline-none focus:border-blue-500 text-sm font-medium transition-all" 
                                type="text" placeholder="Số điện thoại" required 
                            />
                        </div>
                    )}

                    {/* CÁC FIELD KHI ĐẶT LẠI MẬT KHẨU */}
                    {state === 'Đặt lại mật khẩu' && (
                        <>
                            <div className="relative">
                                <KeyRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input 
                                    onChange={e => setOtp(e.target.value)} value={otp}
                                    className="w-full border border-gray-200 pl-11 pr-4 py-3 rounded-xl outline-none focus:border-blue-500 text-sm font-bold tracking-widest text-center" 
                                    type="text" placeholder="Nhập mã OTP 6 số" maxLength={6} required 
                                />
                            </div>

                            <div className="relative">
                                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input 
                                    onChange={e => setNewPassword(e.target.value)} value={newPassword}
                                    className="w-full border border-gray-200 pl-11 pr-4 py-3 rounded-xl outline-none focus:border-blue-500 text-sm font-medium transition-all" 
                                    type="password" placeholder="Mật khẩu mới (ít nhất 6 ký tự)" minLength={6} required 
                                />
                            </div>

                            <div className="relative">
                                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input 
                                    onChange={e => setConfirmPassword(e.target.value)} value={confirmPassword}
                                    className="w-full border border-gray-200 pl-11 pr-4 py-3 rounded-xl outline-none focus:border-blue-500 text-sm font-medium transition-all" 
                                    type="password" placeholder="Xác nhận mật khẩu mới" minLength={6} required 
                                />
                            </div>
                        </>
                    )}
                </div>
                
                {/* NÚT SUBMIT */}
                <button 
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-3 rounded-xl mt-6 hover:bg-blue-700 font-bold transition-all active:scale-95 shadow-md shadow-blue-200 text-sm disabled:opacity-50"
                >
                    {loading ? "Đang xử lý..." : (
                        state === 'Đăng nhập' ? 'Đăng nhập' :
                        state === 'Đăng ký' ? 'Tạo tài khoản' :
                        state === 'Quên mật khẩu' ? 'Gửi mã xác thực OTP' : 'Xác nhận đặt lại mật khẩu'
                    )}
                </button>

                {/* ĐĂNG NHẬP BẰNG MẠNG XÃ HỘI (GOOGLE / FACEBOOK) */}
                {(state === 'Đăng nhập' || state === 'Đăng ký') && (
                    <>
                        <div className="flex items-center my-4">
                            <div className="flex-1 border-t border-gray-100"></div>
                            <span className="px-3 text-[11px] text-gray-400 font-semibold uppercase tracking-wider">Hoặc tiếp tục với</span>
                            <div className="flex-1 border-t border-gray-100"></div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            {/* Nút Đăng nhập bằng Google */}
                            <button
                                type="button"
                                onClick={() => setShowGoogleModal(true)}
                                className="flex items-center justify-center gap-2 py-2.5 px-3 bg-white hover:bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-xl text-xs font-bold text-gray-700 transition-all shadow-2xs active:scale-95"
                            >
                                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                                </svg>
                                <span>Google</span>
                            </button>

                            {/* Nút Đăng nhập bằng Facebook */}
                            <button
                                type="button"
                                onClick={async () => {
                                    try {
                                        const { data } = await axios.post(`${backendUrl}/api/auth/facebook-login`, {
                                            email: "facebook.user@gmail.com",
                                            name: "Facebook User",
                                            facebookId: "fb_123456789"
                                        });
                                        if (data.success) {
                                            localStorage.setItem('token', data.token);
                                            localStorage.setItem('role', data.role);
                                            setToken(data.token);
                                            setRole(data.role);
                                            setUserData(data.user);
                                            setShowLogin(false);
                                            toast.success("Đăng nhập bằng Facebook thành công!");
                                        }
                                    } catch (err) {
                                        toast.error(err.response?.data?.message || "Đăng nhập Facebook thất bại");
                                    }
                                }}
                                className="flex items-center justify-center gap-2 py-2.5 px-3 bg-white hover:bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-xl text-xs font-bold text-gray-700 transition-all shadow-2xs active:scale-95"
                            >
                                <svg className="w-4 h-4 shrink-0 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                                </svg>
                                <span>Facebook</span>
                            </button>
                        </div>
                    </>
                )}

                {/* CHUYỂN ĐỔI CHẾ ĐỘ ĐĂNG NHẬP / ĐĂNG KÝ */}
                {(state === 'Đăng nhập' || state === 'Đăng ký') && (
                    <p className="mt-5 text-center text-xs text-gray-600">
                        {state === 'Đăng nhập' 
                            ? <>Chưa có tài khoản? <span className="text-blue-600 cursor-pointer font-bold hover:underline" onClick={() => setState('Đăng ký')}>Đăng ký ngay</span></>
                            : <>Đã có tài khoản? <span className="text-blue-600 cursor-pointer font-bold hover:underline" onClick={() => setState('Đăng nhập')}>Đăng nhập tại đây</span></>
                        }
                    </p>
                )}

                {/* Nút đóng Modal */}
                <button 
                    type="button" 
                    onClick={() => setShowLogin(false)} 
                    className="absolute top-5 right-5 text-gray-400 hover:text-gray-700 w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
                >
                    ✕
                </button>
            </form>

            {/* Modal Chọn tài khoản Google để đăng nhập */}
            <GoogleAuthModal
                isOpen={showGoogleModal}
                onClose={() => setShowGoogleModal(false)}
                onSuccess={() => setShowLogin(false)}
            />
        </div>
    )
}

export default JobLogin
