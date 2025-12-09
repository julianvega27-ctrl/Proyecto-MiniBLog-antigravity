import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PenSquare, LogOut, User as UserIcon, LayoutGrid, Sun, Moon, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationList } from './NotificationList';

export function Navbar() {
    const { user, signOut } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
    const [showNotifications, setShowNotifications] = useState(false);
    const notificationRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setShowNotifications(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    return (
        <nav className="bg-white dark:bg-neutral-900 border-b border-gray-200 dark:border-neutral-800 sticky top-0 z-10 shadow-sm transition-colors">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-4xl">
                <Link to="/" className="text-xl font-bold text-black dark:text-white border-2 border-black dark:border-white px-2 py-1">
                    MiniBlog
                </Link>

                <div className="flex items-center gap-4">
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-lg text-gray-600 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors"
                        title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                    >
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                    {user ? (
                        <>
                            <div className="relative" ref={notificationRef}>
                                <button
                                    onClick={() => setShowNotifications(!showNotifications)}
                                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors relative"
                                    title="Notifications"
                                >
                                    <Bell size={20} />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full font-bold shadow-sm ring-1 ring-white dark:ring-neutral-900">
                                            {unreadCount > 9 ? '9+' : unreadCount}
                                        </span>
                                    )}
                                </button>

                                {showNotifications && (
                                    <div className="absolute right-0 mt-2 z-50 transform transition-all duration-200 origin-top-right">
                                        <NotificationList
                                            notifications={notifications}
                                            onMarkAsRead={markAsRead}
                                            onMarkAllAsRead={markAllAsRead}
                                        />
                                    </div>
                                )}
                            </div>

                            <Link
                                to="/new-post"
                                className="flex items-center gap-2 bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-lg hover:bg-neutral-800 dark:hover:bg-gray-200 transition-colors text-sm font-medium"
                            >
                                <PenSquare size={18} />
                                <span className="hidden sm:inline">Write Post</span>
                            </Link>

                            <Link
                                to="/dashboard"
                                className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white px-3 py-2 rounded-md transition-colors"
                                title="My Dashboard"
                            >
                                <LayoutGrid size={20} />
                            </Link>

                            <Link
                                to="/profile"
                                className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white px-3 py-2 rounded-md transition-colors"
                                title="My Profile"
                            >
                                <UserIcon size={20} />
                            </Link>

                            <button
                                onClick={handleLogout}
                                className="text-gray-600 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 px-3 py-2 rounded-md transition-colors"
                                title="Logout"
                            >
                                <LogOut size={20} />
                            </button>
                        </>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link
                                to="/login"
                                className="text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white px-4 py-2 text-sm font-medium transition-colors"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-lg hover:bg-neutral-800 dark:hover:bg-gray-200 transition-colors text-sm font-medium"
                            >
                                Register
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
