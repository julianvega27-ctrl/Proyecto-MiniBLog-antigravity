import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Check, Heart, MessageCircle, User } from 'lucide-react';
import type { Notification } from '../types';

interface NotificationListProps {
    notifications: Notification[];
    onMarkAsRead: (id: string) => void;
    onMarkAllAsRead: () => void;
}

export function NotificationList({ notifications, onMarkAsRead, onMarkAllAsRead }: NotificationListProps) {
    if (notifications.length === 0) {
        return (
            <div className="w-80 p-4 text-center bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-lg shadow-xl">
                <p className="text-gray-500 dark:text-gray-400">No notifications yet.</p>
            </div>
        );
    }

    return (
        <div className="w-80 md:w-96 max-h-[500px] overflow-y-auto bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-lg shadow-xl ring-1 ring-black ring-opacity-5">
            <div className="p-4 border-b border-gray-100 dark:border-neutral-800 flex justify-between items-center sticky top-0 bg-white dark:bg-neutral-900 z-10">
                <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
                <button
                    onClick={onMarkAllAsRead}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 flex items-center gap-1"
                >
                    <Check size={14} />
                    Mark all read
                </button>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-neutral-800">
                {notifications.map((notification) => (
                    <div
                        key={notification.id}
                        className={`p-4 hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors ${!notification.is_read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                            }`}
                        onClick={() => !notification.is_read && onMarkAsRead(notification.id)}
                    >
                        <Link to={`/post/${notification.post_id}`} className="flex gap-3">
                            {/* Avatar */}
                            <div className="flex-shrink-0">
                                {notification.sender?.avatar_url ? (
                                    <img
                                        src={notification.sender.avatar_url}
                                        alt={notification.sender.email}
                                        className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-neutral-700"
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-neutral-800 flex items-center justify-center border border-gray-200 dark:border-neutral-700">
                                        <User size={20} className="text-gray-400" />
                                    </div>
                                )}

                                <div className="absolute -mt-4 ml-7 bg-white dark:bg-neutral-900 rounded-full p-0.5">
                                    {notification.type === 'like' ? (
                                        <div className="bg-red-100 p-1 rounded-full"><Heart size={10} className="text-red-500 fill-current" /></div>
                                    ) : (
                                        <div className="bg-blue-100 p-1 rounded-full"><MessageCircle size={10} className="text-blue-500 fill-current" /></div>
                                    )}
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-900 dark:text-gray-100 leading-snug">
                                    <span className="font-semibold text-black dark:text-white">
                                        {notification.sender?.username || notification.sender?.email?.split('@')[0] || 'Someone'}
                                    </span>
                                    {notification.type === 'like' && (
                                        <span className="text-gray-600 dark:text-gray-400"> liked your post.</span>
                                    )}
                                    {notification.type === 'comment' && (
                                        <span className="text-gray-600 dark:text-gray-400"> commented on your post.</span>
                                    )}
                                </p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                    {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                                </p>
                            </div>

                            {!notification.is_read && (
                                <div className="flex-shrink-0 self-center">
                                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                </div>
                            )}
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}
