import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Post } from '../types';

export interface PostWithCounts extends Post {
    likes: { count: number }[];
    comments: { count: number }[];
}

export function usePosts(userId?: string) {
    const [posts, setPosts] = useState<PostWithCounts[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchPosts();
    }, [userId]);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            let query = supabase
                .from('posts')
                .select(`
          *,
          likes (count),
          comments (count)
        `)
                .order('created_at', { ascending: false });

            if (userId) {
                query = query.eq('user_id', userId);
            }

            const { data, error } = await query;

            if (error) throw error;
            setPosts(data as PostWithCounts[]);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return { posts, loading, error, refresh: fetchPosts };
}
