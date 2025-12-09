import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { Notification } from '../types';

export function useNotifications() {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setNotifications([]);
            setUnreadCount(0);
            return;
        }

        fetchNotifications();

        console.log('Setting up notification subscription for user:', user.id);

        // Subscribe to realtime changes
        const subscription = supabase
            .channel('notifications-realtime')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'notifications',
                    filter: `receiver_id=eq.${user.id}`,
                },
                (payload) => {
                    console.log('Realtime Notification Received:', payload);
                    const newNotification = payload.new as Notification;
                    // We need to fetch sender info for the new notification to display it properly immediately
                    // OR we can just add it and let it be partial until refreshed, but better to fetch.
                    fetchSenderForNotification(newNotification).then(enhancedNotification => {
                        setNotifications((prev) => [enhancedNotification, ...prev]);
                        setUnreadCount((prev) => prev + 1);
                    });
                }
            )
            .subscribe((status) => {
                console.log('Notification Subscription Status:', status);
            });

        return () => {
            subscription.unsubscribe();
        };
    }, [user]);

    const fetchSenderForNotification = async (notification: Notification) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', notification.sender_id)
                .maybeSingle();

            if (error) {
                console.error('Error fetching sender profile:', error);
                return notification;
            }
            return { ...notification, sender: data || undefined } as Notification;
        } catch (e) {
            console.error('Exception fetching sender:', e);
            return notification;
        }
    };

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('notifications')
                .select(`
                    *,
                    sender:profiles!notifications_sender_id_fkey(*)
                `)
                .eq('receiver_id', user!.id)
                .order('created_at', { ascending: false })
                .limit(20);

            if (error) {
                console.error('Error fetching notifications:', error);
                // Fallback if join fails (sometimes manual correlation is needed if foreign keys aren't detected by PostgREST)
                const { data: rawData } = await supabase
                    .from('notifications')
                    .select('*')
                    .eq('receiver_id', user!.id)
                    .order('created_at', { ascending: false })
                    .limit(20);

                if (rawData) {
                    // Manually fetch senders
                    const senderIds = [...new Set(rawData.map(n => n.sender_id))];
                    const { data: profiles } = await supabase
                        .from('profiles')
                        .select('*')
                        .in('id', senderIds);

                    const enhanced = rawData.map(n => ({
                        ...n,
                        sender: profiles?.find(p => p.id === n.sender_id)
                    }));
                    setNotifications(enhanced as Notification[]);
                    setUnreadCount(enhanced.filter(n => !n.is_read).length);
                    return;
                }
            }

            if (data) {
                setNotifications(data as Notification[]);
                setUnreadCount(data.filter((n: Notification) => !n.is_read).length);
            }

        } catch (error) {
            console.error('Error in fetchNotifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id: string) => {
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', id);

        if (!error) {
            setNotifications(prev =>
                prev.map(n => (n.id === id ? { ...n, is_read: true } : n))
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        }
    };

    const markAllAsRead = async () => {
        if (!user) return;
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('receiver_id', user.id)
            .eq('is_read', false);

        if (!error) {
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            setUnreadCount(0);
        }
    };

    return { notifications, unreadCount, loading, markAsRead, markAllAsRead };
}
