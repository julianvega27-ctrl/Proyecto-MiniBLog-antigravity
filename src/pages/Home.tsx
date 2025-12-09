import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';
import { usePosts } from '../hooks/usePosts';
import { PostCard } from '../components/PostCard';
import { SearchBar } from '../components/SearchBar';
import { Loader2 } from 'lucide-react';
import type { Category } from '../types';

export function Home() {
    const { posts, loading, error } = usePosts();
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            const { data } = await supabase.from('categories').select('*').order('name');
            if (data) setCategories(data);
        };
        fetchCategories();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600 dark:text-white" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-20 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg">
                Error al cargar publicaciones: {error}
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Últimas Publicaciones</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Descubre lo que está pasando en la comunidad.</p>
            </div>

            <SearchBar />

            {/* Categories Scroll */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {categories.map(category => (
                    <Link
                        key={category.id}
                        to={`/category/${category.slug}`}
                        className="flex-shrink-0 px-4 py-2 bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white transition-colors"
                    >
                        {category.name}
                    </Link>
                ))}
            </div>

            {posts.length === 0 ? (
                <div className="text-center py-20 text-gray-500 dark:text-gray-400">
                    <p className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Aún no hay publicaciones</p>
                    <p>¡Sé el primero en compartir algo!</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {posts.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
                </div>
            )}
        </div>
    );
}
