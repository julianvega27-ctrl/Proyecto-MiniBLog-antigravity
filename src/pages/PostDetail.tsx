import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { CommentSection } from '../components/CommentSection';
import { Loader2, Heart, User as UserIcon, Calendar, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import parse from 'html-react-parser';
import type { Post } from '../types';

export function PostDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [liked, setLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(0);

    useEffect(() => {
        if (id) {
            fetchPost();
            checkIfLiked();
            fetchLikesCount();
        }
    }, [id, user]);

    const fetchPost = async () => {
        try {
            setLoading(true);
            const { data: postData, error: postError } = await supabase
                .from('posts')
                .select('*')
                .eq('id', id)
                .single();

            if (postError) throw postError;

            let profileData = null;
            if (postData.user_id) {
                const { data } = await supabase
                    .from('profiles')
                    .select('email')
                    .eq('id', postData.user_id)
                    .single();
                profileData = data;
            }

            setPost({ ...postData, profiles: profileData } as any);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchLikesCount = async () => {
        const { count } = await supabase
            .from('likes')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', id);
        setLikesCount(count || 0);
    };

    const checkIfLiked = async () => {
        if (!user) return;
        const { data } = await supabase
            .from('likes')
            .select('id')
            .eq('post_id', id)
            .eq('user_id', user.id)
            .maybeSingle();
        setLiked(!!data);
    };

    const handleLike = async () => {
        if (!user) return alert('Please login to like posts');

        if (liked) {
            const { error } = await supabase
                .from('likes')
                .delete()
                .eq('post_id', id)
                .eq('user_id', user.id);

            if (!error) {
                setLiked(false);
                setLikesCount(p => p - 1);
            }
        } else {
            const { error } = await supabase
                .from('likes')
                .insert({ post_id: id, user_id: user.id });

            if (!error) {
                setLiked(true);
                setLikesCount(p => p + 1);
            }
        }
    };

    if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-black dark:text-white" /></div>;
    if (error || !post) return <div className="text-center py-20 text-red-600 dark:text-red-400">Post not found or deleted.</div>;

    return (
        <div className="max-w-3xl mx-auto">
            <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-gray-500 hover:text-black dark:hover:text-white transition-colors">
                <ArrowLeft size={20} /> Back
            </button>

            <article className="bg-white dark:bg-neutral-900 rounded-xl shadow-sm border border-gray-200 dark:border-neutral-800 overflow-hidden mb-8">
                {post.image_url && (
                    <div className="w-full h-64 md:h-96 bg-gray-100 dark:bg-neutral-800">
                        <img src={post.image_url} alt={post.title} className="w-full h-full object-cover" />
                    </div>
                )}

                <div className="p-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">{post.title}</h1>

                    <div className="flex items-center gap-6 text-sm text-gray-500 mb-8 pb-8 border-b border-gray-100 dark:border-neutral-800">
                        <div className="flex items-center gap-2">
                            <div className="bg-gray-100 dark:bg-neutral-800 p-2 rounded-full">
                                <UserIcon size={16} className="text-black dark:text-white" />
                            </div>
                            {/* @ts-ignore - profile join */}
                            <span className="font-medium text-gray-900 dark:text-white">{post.profiles?.email ?? 'Unknown Author'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Calendar size={16} />
                            <time>{format(new Date(post.created_at), 'MMMM d, yyyy')}</time>
                        </div>
                    </div>

                    import parse from 'html-react-parser';
                    // ... imports

                    // ... inside component render
                    <div className="prose prose-neutral dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed">
                        {parse(post.content || '')}
                    </div>

                    <div className="mt-8 pt-8 border-t border-gray-100 dark:border-neutral-800 flex items-center gap-4">
                        <button
                            onClick={handleLike}
                            className={`flex items-center gap-2 px-6 py-2 rounded-full transition-all ${liked
                                ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800'
                                : 'bg-white dark:bg-neutral-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-neutral-700 hover:border-gray-300 dark:hover:border-neutral-600'
                                }`}
                        >
                            <Heart size={20} className={liked ? "fill-current" : ""} />
                            <span className="font-semibold">{likesCount} Likes</span>
                        </button>
                    </div>
                </div>
            </article>

            <div className="bg-white dark:bg-neutral-900 rounded-xl shadow-sm border border-gray-200 dark:border-neutral-800 p-8">
                <CommentSection postId={post.id} postOwnerId={post.user_id} />
            </div>
        </div>
    );
}
