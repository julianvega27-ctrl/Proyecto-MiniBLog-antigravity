import React, { useState, useEffect, useRef } from 'react';
import { X, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Tag } from '../types';

interface TagInputProps {
    value: string[];
    onChange: (tags: string[]) => void;
    placeholder?: string;
}

export function TagInput({ value, onChange, placeholder = "Add tags..." }: TagInputProps) {
    const [inputValue, setInputValue] = useState('');
    const [suggestions, setSuggestions] = useState<Tag[]>([]);
    const [existingTags, setExistingTags] = useState<Tag[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Fetch all tags for initial lookup and suggestions
    // In a real app with many tags, you'd want to debounce search this,
    // but for now loading all is fine for small scale.
    useEffect(() => {
        const fetchTags = async () => {
            const { data } = await supabase.from('tags').select('*').order('name');
            if (data) setExistingTags(data);
        };
        fetchTags();
    }, []);

    // Also fetch the full tag objects for the selected IDs so we can display names
    // Actually, `value` is array of IDs (UUIDs). We need to map them to names.
    // For simplicity in UI, we can just rely on `existingTags` finding them.

    const filteredSuggestions = inputValue.trim() === ''
        ? []
        : existingTags.filter(tag =>
            tag.name.toLowerCase().includes(inputValue.toLowerCase()) &&
            !value.includes(tag.id)
        );

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleKeyDown = async (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            await addTag(inputValue);
        } else if (e.key === 'Backspace' && inputValue === '' && value.length > 0) {
            onChange(value.slice(0, -1));
        }
    };

    const addTag = async (name: string) => {
        const trimmedName = name.trim();
        if (!trimmedName) return;

        // Check if exists in existingTags
        const existing = existingTags.find(t => t.name.toLowerCase() === trimmedName.toLowerCase());

        if (existing) {
            if (!value.includes(existing.id)) {
                onChange([...value, existing.id]);
            }
        } else {
            // Create New Tag
            // Generate simple slug
            const slug = trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

            try {
                const { data, error } = await supabase
                    .from('tags')
                    .insert({ name: trimmedName, slug })
                    .select()
                    .single();

                if (error) throw error;
                if (data) {
                    setExistingTags(prev => [...prev, data]);
                    onChange([...value, data.id]);
                }
            } catch (err) {
                console.error('Error creating tag:', err);
                // Could handle duplicate constraint error specifically if needed
            }
        }
        setInputValue('');
        setShowSuggestions(false);
    };

    const removeTag = (idToRemove: string) => {
        onChange(value.filter(id => id !== idToRemove));
    };

    return (
        <div ref={wrapperRef} className="space-y-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Tags
            </label>
            <div className="relative">
                <div className="flex flex-wrap gap-2 p-2 border border-gray-300 dark:border-neutral-700 rounded-lg bg-white dark:bg-neutral-800 focus-within:ring-2 focus-within:ring-black dark:focus-within:ring-white transition-all min-h-[42px]">
                    {value.map(tagId => {
                        const tag = existingTags.find(t => t.id === tagId);
                        return tag ? (
                            <span key={tagId} className="flex items-center gap-1 bg-gray-100 dark:bg-neutral-700 px-2 py-1 rounded text-sm text-gray-800 dark:text-gray-200">
                                {tag.name}
                                <button
                                    type="button"
                                    onClick={() => removeTag(tagId)}
                                    className="hover:text-red-500"
                                >
                                    <X size={14} />
                                </button>
                            </span>
                        ) : null;
                    })}
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => {
                            setInputValue(e.target.value);
                            setShowSuggestions(true);
                        }}
                        onKeyDown={handleKeyDown}
                        onFocus={() => setShowSuggestions(true)}
                        placeholder={value.length === 0 ? placeholder : ""}
                        className="flex-1 min-w-[120px] bg-transparent outline-none text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-neutral-500"
                    />
                </div>

                {showSuggestions && filteredSuggestions.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-lg shadow-lg max-h-60 overflow-auto">
                        {filteredSuggestions.map(tag => (
                            <button
                                key={tag.id}
                                type="button"
                                onClick={() => {
                                    addTag(tag.name);
                                }}
                                className="w-full text-left px-4 py-2 hover:bg-gray-50 dark:hover:bg-neutral-700 text-gray-700 dark:text-gray-200"
                            >
                                <div className="font-medium">{tag.name}</div>
                                <div className="text-xs text-gray-400">#{tag.slug}</div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
            <p className="text-xs text-gray-500">Press Enter to add a new tag</p>
        </div>
    );
}
