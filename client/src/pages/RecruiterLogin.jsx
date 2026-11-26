import React, { useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  TextField,
  Button,
  Checkbox,
} from "@mui/material";
import { AppContext } from "../context/AppContext";

const RecruiterLogin = () => {
  // States: "Login" | "Register" | "Forgot" | "Reset"
  const [state, setState] = useState("Login"); 
  const { backendUrl, setToken, setRole, setUserData } = useContext(AppContext);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);

  // States cho Quên mật khẩu doanh nghiệp
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [receivedOtp, setReceivedOtp] = useState("");
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  // Hàm xử lý Đăng nhập / Đăng ký / Quên mật khẩu
  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (state === "Login") {
        // ĐĂNG NHẬP NHÀ TUYỂN DỤNG
        const { data } = await axios.post(`${backendUrl}/api/company/login`, { email, password });

        if (data.success) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('role', 'recruiter');

          setToken(data.token);
          setRole('recruiter');
          setUserData(data.userData);

          toast.success("Đăng nhập thành công!");
          navigate('/dashboard');
        } else {
          toast.error(data.message);
        }
      } else if (state === "Register") {
        // ĐĂNG KÝ NHÀ TUYỂN DỤNG
        if (password !== rePassword) {
          setLoading(false);
          return toast.error("Mật khẩu xác nhận không khớp!");
        }
        if (!agreeTerms) {
          setLoading(false);
          return toast.error("Bạn phải đồng ý với điều khoản dịch vụ!");
        }

        const { data } = await axios.post(`${backendUrl}/api/company/register`, {
          fullName,
          companyName,
          email,
          password
        });

        if (data.success) {
          toast.success("Đăng ký thành công! Hãy đăng nhập.");
          setState("Login");
        } else {
          toast.error(data.message);
        }
      } else if (state === "Forgot") {
        // QUÊN MẬT KHẨU - YÊU CẦU OTP
        const { data } = await axios.post(`${backendUrl}/api/company/forgot-password`, { email });

        if (data.success) {
          setReceivedOtp(data.otp);
          setOtp(data.otp);
          setState("Reset");
          toast.success("Mã OTP xác thực đã được tạo!");
        } else {
          toast.error(data.message);
        }
      } else if (state === "Reset") {
        // ĐẶT LẠI MẬT KHẨU DOANH NGHIỆP
        if (newPassword !== confirmPassword) {
          setLoading(false);
          return toast.error("Mật khẩu xác nhận không khớp!");
        }

        const { data } = await axios.post(`${backendUrl}/api/company/reset-password`, {
          email,
          otp,
          newPassword
        });

        if (data.success) {
          toast.success("Đặt lại mật khẩu thành công! Vui lòng đăng nhập.");
          setState("Login");
          setPassword("");
          setNewPassword("");
          setConfirmPassword("");
          setOtp("");
          setReceivedOtp("");
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {
      console.error("Lỗi xác thực doanh nghiệp:", error);
      toast.error(error.response?.data?.message || "Đã có lỗi xảy ra!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-blue-600 tracking-tighter mb-2">
            Bot<span className="text-gray-800">CV</span> Business
          </h2>
          <p className="text-gray-500 text-sm font-medium">
            {state === "Login" && "Chào mừng Nhà tuyển dụng quay trở lại"}
            {state === "Register" && "Khởi tạo tài khoản doanh nghiệp của bạn"}
            {state === "Forgot" && "Khôi phục quyền truy cập tài khoản doanh nghiệp"}
            {state === "Reset" && "Thiết lập mật khẩu mới cho tài khoản doanh nghiệp"}
          </p>
        </div>

        {/* Demo OTP Banner */}
        {state === "Reset" && receivedOtp && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-center justify-between">
            <div>
              <span className="font-medium text-gray-600 block">Mã xác thực OTP của bạn:</span>
              <span className="font-mono font-black text-blue-600 text-base tracking-widest">{receivedOtp}</span>
            </div>
            <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">15 phút</span>
          </div>
        )}

        <form onSubmit={onSubmitHandler} className="space-y-4">
          {state === "Register" && (
            <>
              <TextField
                fullWidth
                label="Họ và tên người đại diện"
                variant="outlined"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                size="small"
              />
              <TextField
                fullWidth
                label="Tên công ty / Doanh nghiệp"
                variant="outlined"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
                size="small"
              />
            </>
          )}

          {/* Email field */}
          <TextField
            fullWidth
            label="Email công việc"
            type="email"
            variant="outlined"
            value={email}
            disabled={state === "Reset"}
            onChange={(e) => setEmail(e.target.value)}
            required
            size="small"
          />

          {/* Password field for Login & Register */}
          {(state === "Login" || state === "Register") && (
            <div>
              <TextField
                fullWidth
                label="Mật khẩu"
                type="password"
                variant="outlined"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                size="small"
              />
              {state === "Login" && (
                <div className="text-right mt-1.5">
                  <span
                    onClick={() => setState("Forgot")}
                    className="text-xs text-blue-600 font-bold hover:underline cursor-pointer"
                  >
                    Quên mật khẩu?
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Fields for Reset mode */}
          {state === "Reset" && (
            <>
              <TextField
                fullWidth
                label="Mã OTP xác thực 6 số"
                variant="outlined"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                size="small"
                inputProps={{ maxLength: 6 }}
              />
              <TextField
                fullWidth
                label="Mật khẩu mới (ít nhất 6 ký tự)"
                type="password"
                variant="outlined"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                size="small"
              />
              <TextField
                fullWidth
                label="Xác nhận mật khẩu mới"
                type="password"
                variant="outlined"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                size="small"
              />
            </>
          )}

          {state === "Register" && (
            <>
              <TextField
                fullWidth
                label="Xác nhận mật khẩu"
                type="password"
                variant="outlined"
                value={rePassword}
                onChange={(e) => setRePassword(e.target.value)}
                required
                size="small"
              />
              <div className="flex items-center gap-2 mt-2">
                <Checkbox 
                  checked={agreeTerms} 
                  onChange={(e) => setAgreeTerms(e.target.checked)} 
                  color="primary"
                  size="small"
                />
                <span className="text-xs text-gray-600">
                  Tôi đồng ý với các <span className="text-blue-600 cursor-pointer">điều khoản</span> và <span className="text-blue-600 cursor-pointer">chính sách bảo mật</span>.
                </span>
              </div>
            </>
          )}

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{
              backgroundColor: "#2563eb",
              py: 1.2,
              mt: 2,
              fontWeight: "bold",
              textTransform: "none",
              borderRadius: "10px",
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.2)",
              '&:hover': {
                backgroundColor: "#1d4ed8",
                boxShadow: "0 6px 16px rgba(37, 99, 235, 0.3)",
              }
            }}
          >
            {loading ? "Đang xử lý..." : (
              state === "Login" ? "Đăng nhập ngay" :
              state === "Register" ? "Đăng ký tài khoản" :
              state === "Forgot" ? "Gửi mã xác thực OTP" : "Đặt lại mật khẩu"
            )}
          </Button>
        </form>

        <div className="text-center mt-6 pt-5 border-t border-gray-50">
          {(state === "Forgot" || state === "Reset") ? (
            <p className="text-sm text-gray-500">
              <span
                onClick={() => setState("Login")}
                className="text-blue-600 font-bold cursor-pointer hover:text-blue-700 underline-offset-4 hover:underline"
              >
                &larr; Quay lại trang Đăng nhập
              </span>
            </p>
          ) : (
            <p className="text-sm text-gray-500">
              {state === "Login" ? "Bạn chưa có tài khoản doanh nghiệp?" : "Đã có tài khoản doanh nghiệp?"}{" "}
              <span
                onClick={() => setState(state === "Login" ? "Register" : "Login")}
                className="text-blue-600 font-bold cursor-pointer hover:text-blue-700 underline-offset-4 hover:underline"
              >
                {state === "Login" ? "Đăng ký ngay" : "Đăng nhập tại đây"}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecruiterLogin;
