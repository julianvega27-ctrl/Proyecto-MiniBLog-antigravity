import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { PostCard } from '../components/PostCard';
import { Loader2 } from 'lucide-react';
import type { Post } from '../types';

export function CategoryPage() {
    const { slug } = useParams();
    const [posts, setPosts] = useState<Post[]>([]);
    const [categoryName, setCategoryName] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPosts = async () => {
            if (!slug) return;
            setLoading(true);
            try {
                // First get category ID from slug
                const { data: categoryData, error: catError } = await supabase
                    .from('categories')
                    .select('id, name')
                    .eq('slug', slug)
                    .single();

                if (catError) throw new Error('Category not found');
                setCategoryName(categoryData.name);

                // Fetch posts for this category
                const { data, error } = await supabase
                    .from('posts')
                    .select(`
                        *,
                        likes:likes(count),
                        comments:comments(count),
                        profiles:user_id(username, avatar_url)
                    `)
                    .eq('category_id', categoryData.id)
                    .order('created_at', { ascending: false });

                if (error) throw error;

                // Map the data to fit Post interface (handling counts array to number)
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
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Category: {categoryName}</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Posts in this category</p>
            </div>

            <div className="grid gap-6">
                {posts.length === 0 ? (
                    <p className="text-gray-500">No posts in this category yet.</p>
                ) : (
                    posts.map(post => <PostCard key={post.id} post={post} />)
                )}
            </div>
        </div>
    );
}
