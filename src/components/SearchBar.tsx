import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2, Tag, Folder } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Category, Tag as TagType } from '../types';

export function SearchBar() {
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<{ categories: Category[], tags: TagType[] }>({ categories: [], tags: [] });
    const [loading, setLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Debounce logic
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.trim().length >= 2) {
                performSearch(query);
            } else {
                setResults({ categories: [], tags: [] });
            }
        }, 400);

        return () => clearTimeout(timer);
    }, [query]);

    const performSearch = async (searchTerm: string) => {
        setLoading(true);
        try {
            // Parallel fetch for speed
            const [catRes, tagRes] = await Promise.all([
                supabase.from('categories').select('*').ilike('name', `%${searchTerm}%`).limit(5),
                supabase.from('tags').select('*').ilike('name', `%${searchTerm}%`).limit(5)
            ]);

            setResults({
                categories: catRes.data || [],
                tags: tagRes.data || []
            });
            setShowDropdown(true);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    // Close on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (path: string) => {
        navigate(path);
        setShowDropdown(false);
        setQuery('');
    };

    const hasResults = results.categories.length > 0 || results.tags.length > 0;

    return (
        <div ref={wrapperRef} className="relative w-full max-w-xl mx-auto z-50">
            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        if (e.target.value.length < 2) setShowDropdown(false);
                    }}
                    placeholder="Buscar categorías o etiquetas..."
                    className="w-full pl-10 pr-4 py-3 bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl shadow-sm focus:ring-2 focus:ring-black dark:focus:ring-white outline-none transition-all"
                />
                <div className="absolute left-3 top-3.5 text-gray-400">
                    {loading ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} />}
                </div>
            </div>

            {showDropdown && query.length >= 2 && (
                <div className="absolute w-full mt-2 bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                    {!loading && !hasResults && (
                        <div className="p-4 text-center text-gray-500">
                            No se encontraron resultados para "{query}"
                        </div>
                    )}

                    {results.categories.length > 0 && (
                        <div className="py-2">
                            <h3 className="px-4 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">Categorías</h3>
                            {results.categories.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => handleSelect(`/category/${cat.slug}`)}
                                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors text-left"
                                >
                                    <div className="p-1.5 bg-blue-50 text-blue-600 rounded-md">
                                        <Folder size={16} />
                                    </div>
                                    <span className="font-medium text-gray-700 dark:text-gray-200">{cat.name}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    {results.tags.length > 0 && (
                        <div className="py-2 border-t border-gray-100 dark:border-neutral-800">
                            <h3 className="px-4 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">Etiquetas</h3>
                            {results.tags.map(tag => (
                                <button
                                    key={tag.id}
                                    onClick={() => handleSelect(`/tag/${tag.slug}`)}
                                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors text-left"
                                >
                                    <div className="p-1.5 bg-green-50 text-green-600 rounded-md">
                                        <Tag size={16} />
                                    </div>
                                    <span className="font-medium text-gray-700 dark:text-gray-200">{tag.name}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
