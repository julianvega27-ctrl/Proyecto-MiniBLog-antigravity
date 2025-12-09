import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { Send, User as UserIcon, Trash2 } from 'lucide-react';
import type { Comment } from '../types';

type CommentWithProfile = Comment & {
    profiles: {
        email: string;
    };
};

export function CommentSection({ postId, postOwnerId }: { postId: string, postOwnerId: string }) {
    const { user } = useAuth();
    const [comments, setComments] = useState<CommentWithProfile[]>([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchComments();
    }, [postId]);

    const fetchComments = async () => {
        try {
            const { data: commentsData, error: commentsError } = await supabase
                .from('comments')
                .select('*')
                .eq('post_id', postId)
                .order('created_at', { ascending: true });

            if (commentsError) throw commentsError;

            // Fetch profiles separately
            const userIds = [...new Set(commentsData.map(c => c.user_id))];
            let profilesMap: Record<string, { email: string }> = {};

            if (userIds.length > 0) {
                const { data: profilesData } = await supabase
                    .from('profiles')
                    .select('id, email')
                    .in('id', userIds);

                if (profilesData) {
                    profilesMap = profilesData.reduce((acc, profile) => {
                        acc[profile.id] = { email: profile.email };
                        return acc;
                    }, {} as Record<string, { email: string }>);
                }
            }

            const commentsWithProfiles = commentsData.map(comment => ({
                ...comment,
                profiles: profilesMap[comment.user_id] || { email: 'Unknown' }
            }));

            setComments(commentsWithProfiles);
        } catch (err) {
            console.error('Error fetching comments:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !newComment.trim()) return;

        try {
            const { error } = await supabase
                .from('comments')
                .insert({
                    post_id: postId,
                    user_id: user.id,
                    content: newComment.trim(),
                });

            if (error) throw error;

            setNewComment('');
            fetchComments();
        } catch (err: any) {
            alert('Error adding comment: ' + err.message);
        }
    };

    const handleDelete = async (commentId: string) => {
        if (!confirm('Are you sure you want to delete this comment?')) return;

        try {
            const { error } = await supabase
                .from('comments')
                .delete()
                .eq('id', commentId);

            if (error) throw error;

            setComments(prev => prev.filter(c => c.id !== commentId));
        } catch (err: any) {
            alert('Error deleting comment: ' + err.message);
        }
    };

    return (
        <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Comments ({comments.length})</h3>

            <div className="space-y-4">
                {loading ? (
                    <p className="text-gray-500">Loading comments...</p>
                ) : comments.length === 0 ? (
                    <p className="text-gray-500 italic">No comments yet. Be the first to say something!</p>
                ) : (
                    comments.map((comment) => {
                        const isAuthor = user && user.id === comment.user_id;
                        const isPostOwner = user && user.id === postOwnerId;
                        const canDelete = isAuthor || isPostOwner;

                        return (
                            <div key={comment.id} className="bg-gray-50 dark:bg-neutral-800 p-4 rounded-lg group">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="bg-gray-100 dark:bg-neutral-700 p-1.5 rounded-full">
                                            <UserIcon size={14} className="text-black dark:text-white" />
                                        </div>
                                        <span className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                                            {comment.profiles?.email?.split('@')[0] || 'Anonymous'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-gray-500">
                                            {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                                        </span>
                                        {canDelete && (
                                            <button
                                                onClick={() => handleDelete(comment.id)}
                                                className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                                                title="Delete comment"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <p className="text-gray-700 dark:text-gray-300">{comment.content}</p>
                            </div>
                        );
                    })
                )}
            </div>

            {user ? (
                <form onSubmit={handleSubmit} className="flex gap-3">
                    <input
                        type="text"
                        className="flex-1 px-4 py-2 border border-gray-300 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white rounded-lg focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white transition-colors"
                        placeholder="Write a comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                    />
                    <button
                        type="submit"
                        disabled={!newComment.trim()}
                        className="bg-black text-white p-2.5 rounded-lg hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send size={20} />
                    </button>
                </form>
            ) : (
                <div className="bg-gray-50 dark:bg-neutral-800 text-gray-800 dark:text-gray-200 p-4 rounded-lg text-center text-sm">
                    Please login to leave a comment.
                </div>
            )}
        </div>
    );
}
