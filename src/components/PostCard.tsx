import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, Heart } from 'lucide-react';
import type { Post } from '../types';

type PostWithCounts = Post & {
    likes: { count: number }[];
    comments: { count: number }[];
    user_email?: string; // We'll try to fetch user email if possible, or just ID
};

interface PostCardProps {
    post: PostWithCounts;
}

export function PostCard({ post }: PostCardProps) {
    const likesCount = post.likes?.[0]?.count ?? 0;
    const commentsCount = post.comments?.[0]?.count ?? 0;

    return (
        <Link to={`/post/${post.id}`} className="block group">
            <article className="bg-white dark:bg-neutral-900 rounded-xl shadow-sm border border-gray-200 dark:border-neutral-800 overflow-hidden hover:shadow-md transition-shadow">
                {post.image_url && (
                    <div className="aspect-video w-full overflow-hidden bg-gray-100 dark:bg-neutral-800">
                        <img
                            src={post.image_url}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                    </div>
                )}
                <div className="p-5">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 group-hover:underline transition-all mb-2">
                        {post.title}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
                        {post.content}
                    </p>

                    <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-500 pt-4 border-t border-gray-100 dark:border-neutral-800">
                        <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1.5">
                                <Heart size={16} className={likesCount > 0 ? "text-red-500 fill-red-500" : ""} />
                                {likesCount}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <MessageSquare size={16} />
                                {commentsCount}
                            </span>
                        </div>
                        <time dateTime={post.created_at}>
                            {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                        </time>
                    </div>
                </div>
            </article>
        </Link>
    );
}
