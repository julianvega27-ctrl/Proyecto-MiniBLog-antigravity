import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { PostCard } from '../components/PostCard';
import { Loader2 } from 'lucide-react';
import type { Post } from '../types';

export function TagPage() {
    const { slug } = useParams();
    const [posts, setPosts] = useState<Post[]>([]);
    const [tagName, setTagName] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPosts = async () => {
            if (!slug) return;
            setLoading(true);
            try {
                // 1. Get Tag ID
                const { data: tagData, error: tagError } = await supabase
                    .from('tags')
                    .select('id, name')
                    .eq('slug', slug)
                    .single();

                if (tagError) throw new Error('Tag not found');
                setTagName(tagData.name);

                // 2. Get Post IDs from pivot
                const { data: pivotData, error: pivotError } = await supabase
                    .from('post_tags')
                    .select('post_id')
                    .eq('tag_id', tagData.id);

                if (pivotError) throw pivotError;

                const postIds = pivotData.map(p => p.post_id);

                if (postIds.length === 0) {
                    setPosts([]);
                    return;
                }

                // 3. Fetch Posts
                const { data, error } = await supabase
                    .from('posts')
                    .select(`
                        *,
                        likes:likes(count),
                        comments:comments(count),
                        profiles:user_id(username, avatar_url)
                    `)
                    .in('id', postIds)
                    .order('created_at', { ascending: false });

                if (error) throw error;

                const formattedPosts = (data || []).map((post: any) => ({
                    ...post,
                    likes_count: post.likes?.[0]?.count || 0,
                    comments_count: post.comments?.[0]?.count || 0
                }));

                setPosts(formattedPosts);

            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
    }, [slug]);

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
    if (error) return <div className="p-8 text-center text-red-500">Error: {error}</div>;

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Tag: #{tagName}</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Posts tagged with {tagName}</p>
            </div>

            <div className="grid gap-6">
                {posts.length === 0 ? (
                    <p className="text-gray-500">No posts with this tag yet.</p>
                ) : (
                    posts.map(post => <PostCard key={post.id} post={post} />)
                )}
            </div>
        </div>
    );
}
