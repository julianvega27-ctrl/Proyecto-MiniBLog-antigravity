import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../hooks/usePosts';
import { supabase } from '../lib/supabase';
import { Loader2, Plus, Edit2, Trash2, MessageSquare, Heart } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

export function Dashboard() {
    const { user } = useAuth();
    const { posts, loading, error, refresh } = usePosts(user?.id);

    const handleDelete = async (postId: string) => {
        if (!confirm('Are you sure you want to delete this post?')) return;

        try {
            const { error } = await supabase.from('posts').delete().eq('id', postId);
            if (error) throw error;
            refresh();
        } catch (err: any) {
            alert('Error deleting post: ' + err.message);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-black dark:text-white" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-20 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg">
                Error loading dashboard: {error}
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mi Panel</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">Gestiona tus publicaciones y contenido.</p>
                </div>
                <Link
                    to="/new-post"
                    className="flex items-center gap-2 bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-lg hover:bg-neutral-800 dark:hover:bg-gray-200 transition-colors font-medium"
                >
                    <Plus size={20} />
                    Crear Publicación
                </Link>
            </div>

            {posts.length === 0 ? (
                <div className="text-center py-20 bg-white dark:bg-neutral-900 rounded-xl border border-gray-200 dark:border-neutral-800 shadow-sm">
                    <p className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Aún no hay publicaciones</p>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">Todavía no has creado ninguna publicación.</p>
                    <Link
                        to="/new-post"
                        className="inline-flex items-center gap-2 text-black dark:text-white font-medium hover:underline"
                    >
                        Empezar a escribir
                    </Link>
                </div>
            ) : (
                <div className="bg-white dark:bg-neutral-900 rounded-xl border border-gray-200 dark:border-neutral-800 shadow-sm overflow-hidden">
                    <ul className="divide-y divide-gray-200 dark:divide-neutral-800">
                        {posts.map((post) => (
                            <li key={post.id} className="p-6 hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                                            <Link to={`/post/${post.id}`} className="hover:text-black dark:hover:text-gray-300 hover:underline">
                                                {post.title}
                                            </Link>
                                        </h3>
                                        <p className="text-gray-500 dark:text-gray-400 text-sm mb-3">
                                            Publicado {formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: es })}
                                        </p>
                                        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                                            <span className="flex items-center gap-1.5">
                                                <Heart size={16} />
                                                {post.likes?.[0]?.count ?? 0}
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <MessageSquare size={16} />
                                                {post.comments?.[0]?.count ?? 0}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Link
                                            to={`/edit-post/${post.id}`}
                                            className="p-2 text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-700 rounded-lg transition-colors"
                                            title="Editar"
                                        >
                                            <Edit2 size={18} />
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(post.id)}
                                            className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                            title="Eliminar"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
