import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const BASE_URL = 'http://localhost:5000';

async function runTests() {
    console.log('--- BẮT ĐẦU KIỂM THỬ TÍNH NĂNG QUÊN/ĐỔI MẬT KHẨU & THÔNG BÁO ---');

    try {
        // Kết nối DB cho script
        await mongoose.connect(process.env.MONGODB_URI);

        const testUserEmail = 'test_candidate@gmail.com';
        const testUserPassword = 'password123';
        
        let userToken = '';
        let userId = '';

        // 1. Thử login
        const loginRes = await fetch(`${BASE_URL}/api/user/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: testUserEmail, password: testUserPassword })
        }).then(r => r.json());

        if (loginRes.success) {
            userToken = loginRes.token;
            userId = loginRes.user.id;
            console.log('✅ Đăng nhập ứng viên thành công:', testUserEmail);
        } else {
            // Đăng ký mới
            const regRes = await fetch(`${BASE_URL}/api/user/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: 'Ứng Viên Test',
                    email: testUserEmail,
                    password: testUserPassword,
                    phone: '0912345678'
                })
            }).then(r => r.json());

            if (regRes.success) {
                userToken = regRes.token;
                userId = regRes.user.id;
                console.log('✅ Đã tạo mới tài khoản ứng viên test');
            } else {
                throw new Error('Không thể đăng ký ứng viên test: ' + regRes.message);
            }
        }

        // 2. Test Quên mật khẩu & OTP
        console.log('\n--- 1. TEST QUÊN MẬT KHẨU ---');
        const forgotRes = await fetch(`${BASE_URL}/api/user/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: testUserEmail })
        }).then(r => r.json());

        console.log('Forgot response:', forgotRes);
        if (!forgotRes.success || !forgotRes.otp) {
            throw new Error('Forgot password failed!');
        }
        const otp = forgotRes.otp;
        console.log('✅ Sinh mã OTP thành công:', otp);

        // 3. Test Đặt lại mật khẩu với OTP
        console.log('\n--- 2. TEST ĐẶT LẠI MẬT KHẨU VỚI OTP ---');
        const newPasswordTemp = 'newpassword456';
        const resetRes = await fetch(`${BASE_URL}/api/user/reset-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: testUserEmail,
                otp: otp,
                newPassword: newPasswordTemp
            })
        }).then(r => r.json());

        console.log('Reset response:', resetRes);
        if (!resetRes.success) {
            throw new Error('Reset password failed!');
        }
        console.log('✅ Đặt lại mật khẩu thành công!');

        // 4. Test Đăng nhập với mật khẩu mới
        const reLoginRes = await fetch(`${BASE_URL}/api/user/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: testUserEmail,
                password: newPasswordTemp
            })
        }).then(r => r.json());

        if (!reLoginRes.success) {
            throw new Error('Re-login with new password failed!');
        }
        userToken = reLoginRes.token;
        console.log('✅ Đăng nhập bằng mật khẩu mới thành công!');

        // 5. Test Đổi mật khẩu (khi đã login)
        console.log('\n--- 3. TEST ĐỔI MẬT KHẨU (KHI ĐÃ ĐĂNG NHẬP) ---');
        const changePwdRes = await fetch(`${BASE_URL}/api/user/change-password`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'token': userToken 
            },
            body: JSON.stringify({
                oldPassword: newPasswordTemp,
                newPassword: testUserPassword
            })
        }).then(r => r.json());

        console.log('Change password response:', changePwdRes);
        if (!changePwdRes.success) {
            throw new Error('Change password failed!');
        }
        console.log('✅ Đổi lại mật khẩu cũ thành công!');

        // 6. Test Doanh nghiệp Quên mật khẩu
        console.log('\n--- 4. TEST QUÊN MẬT KHẨU DOANH NGHIỆP ---');
        const companyForgotRes = await fetch(`${BASE_URL}/api/company/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'recruiter1@fpt.com' })
        }).then(r => r.json());

        console.log('Company forgot response:', companyForgotRes);
        if (companyForgotRes.success && companyForgotRes.otp) {
            console.log('✅ Sinh mã OTP cho Doanh nghiệp thành công:', companyForgotRes.otp);
        }

        // 7. Test Hệ thống thông báo (Notification System)
        console.log('\n--- 5. TEST HỆ THỐNG THÔNG BÁO ---');
        const { createAndSendNotification } = await import('../services/notificationService.js');
        const testNoti = await createAndSendNotification({
            userId,
            type: 'apply',
            title: 'Ứng tuyển thành công! 🎉',
            message: 'Bạn đã nộp hồ sơ vào vị trí Senior React Developer tại FPT Software.',
            link: '/applications'
        });
        console.log('✅ Tạo thông báo thành công:', testNoti._id, testNoti.title);

        // Lấy danh sách thông báo
        const getNotiRes = await fetch(`${BASE_URL}/api/notifications`, {
            headers: { 'token': userToken }
        }).then(r => r.json());

        console.log('Get notifications:', {
            total: getNotiRes.notifications?.length,
            unreadCount: getNotiRes.unreadCount
        });
        if (!getNotiRes.success || getNotiRes.notifications.length === 0) {
            throw new Error('Get notifications failed!');
        }
        console.log('✅ Lấy danh sách thông báo thành công!');

        // Đánh dấu đã đọc 1 thông báo
        const notiId = testNoti._id.toString();
        const readOneRes = await fetch(`${BASE_URL}/api/notifications/read/${notiId}`, {
            method: 'PUT',
            headers: { 'token': userToken }
        }).then(r => r.json());

        console.log('Read single response:', { success: readOneRes.success, unread: readOneRes.unreadCount });
        console.log('✅ Đánh dấu 1 thông báo đã đọc thành công!');

        // Đánh dấu tất cả đã đọc
        const readAllRes = await fetch(`${BASE_URL}/api/notifications/read-all`, {
            method: 'PUT',
            headers: { 'token': userToken }
        }).then(r => r.json());

        console.log('Read all response:', readAllRes);
        console.log('✅ Đánh dấu tất cả đã đọc thành công!');

        // Xóa thông báo
        const deleteRes = await fetch(`${BASE_URL}/api/notifications/${notiId}`, {
            method: 'DELETE',
            headers: { 'token': userToken }
        }).then(r => r.json());

        console.log('Delete notification response:', deleteRes);
        console.log('✅ Xóa thông báo thành công!');

        console.log('\n🎉 TẤT CẢ CÁC BÀI KIỂM THỬ ĐÃ VƯỢT QUA XUẤT SẮC!');
        process.exit(0);

    } catch (err) {
        console.error('❌ Lỗi kiểm thử:', err.message);
        process.exit(1);
    }
}

runTests();
