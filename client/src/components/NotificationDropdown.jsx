import React, { useState, useRef, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { Bell, CheckCheck, Trash2, CheckCircle2, Clock, Briefcase, Info, X } from 'lucide-react';

const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    const now = new Date();
    const past = new Date(dateString);
    const diffInSeconds = Math.floor((now - past) / 1000);

    if (diffInSeconds < 60) return 'Vừa xong';
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes} phút trước`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} giờ trước`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} ngày trước`;
    return past.toLocaleDateString('vi-VN');
};

const NotificationDropdown = () => {
    const { 
        notifications, 
        unreadNotificationsCount, 
        markNotificationAsRead, 
        markAllNotificationsAsRead, 
        deleteNotification 
    } = useContext(AppContext);

    const [isOpen, setIsOpen] = useState(false);
    const [filter, setFilter] = useState('all'); // 'all' | 'unread'
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    // Đóng dropdown khi click ra ngoài
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const filteredNotifications = filter === 'unread' 
        ? notifications.filter(n => !n.isRead) 
        : notifications;

    const getIconForType = (type) => {
        switch (type) {
            case 'apply':
                return <CheckCircle2 size={18} className="text-blue-500" />;
            case 'status_update':
                return <Clock size={18} className="text-amber-500" />;
            case 'job_alert':
                return <Briefcase size={18} className="text-emerald-500" />;
            default:
                return <Info size={18} className="text-purple-500" />;
        }
    };

    const handleItemClick = (noti) => {
        if (!noti.isRead) {
            markNotificationAsRead(noti._id);
        }
        setIsOpen(false);
        if (noti.link) {
            navigate(noti.link);
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Bell Icon Button */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50/80 rounded-full transition-all focus:outline-none"
                title="Thông báo"
            >
                <Bell size={21} className={unreadNotificationsCount > 0 ? "text-blue-600" : "text-gray-600"} />
                {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 bg-red-500 text-white text-[11px] font-bold rounded-full flex items-center justify-center ring-2 ring-white animate-pulse shadow-sm">
                        {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                    </span>
                )}
            </button>

            {/* Dropdown Menu Panel */}
            {isOpen && (
                <div className="absolute right-0 mt-3 w-84 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden transform transition-all duration-200 origin-top-right">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <h3 className="font-bold text-gray-800 text-base">Thông báo</h3>
                                {unreadNotificationsCount > 0 && (
                                    <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full font-bold">
                                        {unreadNotificationsCount} mới
                                    </span>
                                )}
                            </div>
                            {unreadNotificationsCount > 0 && (
                                <button
                                    onClick={markAllNotificationsAsRead}
                                    className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 hover:underline"
                                    title="Đánh dấu tất cả là đã đọc"
                                >
                                    <CheckCheck size={14} />
                                    <span>Đã đọc tất cả</span>
                                </button>
                            )}
                        </div>

                        {/* Filter Tabs */}
                        <div className="flex items-center gap-2 mt-2">
                            <button
                                onClick={() => setFilter('all')}
                                className={`text-xs px-3 py-1 rounded-full font-medium transition-all ${filter === 'all' ? 'bg-blue-600 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                            >
                                Tất cả ({notifications.length})
                            </button>
                            <button
                                onClick={() => setFilter('unread')}
                                className={`text-xs px-3 py-1 rounded-full font-medium transition-all ${filter === 'unread' ? 'bg-blue-600 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                            >
                                Chưa đọc ({unreadNotificationsCount})
                            </button>
                        </div>
                    </div>

                    {/* Notification List */}
                    <div className="max-h-[420px] overflow-y-auto divide-y divide-gray-50">
                        {filteredNotifications.length === 0 ? (
                            <div className="py-12 px-4 text-center">
                                <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <Bell size={24} className="opacity-70" />
                                </div>
                                <p className="text-sm font-semibold text-gray-700">Chưa có thông báo nào</p>
                                <p className="text-xs text-gray-400 mt-1">Các thông báo mới về đơn ứng tuyển sẽ hiển thị ở đây</p>
                            </div>
                        ) : (
                            filteredNotifications.map((noti) => (
                                <div
                                    key={noti._id}
                                    className={`p-3.5 hover:bg-blue-50/40 transition-colors flex items-start gap-3 relative group cursor-pointer ${!noti.isRead ? 'bg-blue-50/20' : ''}`}
                                    onClick={() => handleItemClick(noti)}
                                >
                                    {/* Icon */}
                                    <div className="mt-0.5 shrink-0 w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center border border-gray-100">
                                        {getIconForType(noti.type)}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0 pr-6">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <h4 className={`text-xs truncate ${!noti.isRead ? 'font-bold text-gray-900' : 'font-semibold text-gray-700'}`}>
                                                {noti.title}
                                            </h4>
                                            {!noti.isRead && (
                                                <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0"></span>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                                            {noti.message}
                                        </p>
                                        <span className="text-[10px] text-gray-400 mt-1.5 block">
                                            {formatTimeAgo(noti.createdAt)}
                                        </span>
                                    </div>

                                    {/* Delete action button */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteNotification(noti._id);
                                        }}
                                        className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 rounded-md transition-opacity absolute right-2 top-3"
                                        title="Xóa thông báo"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer */}
                    {filteredNotifications.length > 0 && (
                        <div className="p-2.5 text-center border-t border-gray-100 bg-gray-50/30">
                            <button
                                onClick={() => {
                                    setIsOpen(false);
                                    navigate('/applications');
                                }}
                                className="text-xs text-blue-600 hover:text-blue-800 font-bold hover:underline"
                            >
                                Xem tất cả hồ sơ ứng tuyển &rarr;
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default NotificationDropdown;
