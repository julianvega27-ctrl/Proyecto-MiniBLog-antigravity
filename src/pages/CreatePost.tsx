import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { uploadImage } from '../lib/storage';
import { Image as ImageIcon, Loader2 } from 'lucide-react';
import { CategorySelect } from '../components/CategorySelect';
import { TagInput } from '../components/TagInput';
import { RichTextEditor } from '../components/RichTextEditor';

export function CreatePost() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

    const [image, setImage] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        setLoading(true);
        setError(null);

        try {
            let imageUrl = null;
            if (image) {
                imageUrl = await uploadImage(image);
            }

            // Insert Post with Category ID
            const { data: postData, error: insertError } = await supabase
                .from('posts')
                .insert({
                    user_id: user.id,
                    title,
                    content,
                    image_url: imageUrl,
                    category_id: categoryId || null
                })
                .select()
                .single();

            if (insertError) throw insertError;

            // Insert Tags
            if (selectedTagIds.length > 0 && postData) {
                const tagInserts = selectedTagIds.map(tagId => ({
                    post_id: postData.id,
                    tag_id: tagId
                }));
                const { error: tagError } = await supabase
                    .from('post_tags')
                    .insert(tagInserts);

                if (tagError) console.error('Error adding tags:', tagError);
            }

            navigate('/');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validation
        const validTypes = ['image/png', 'image/jpeg', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            setError('File must be PNG, JPG, or WEBP.');
            return;
        }

        const maxSize = 3 * 1024 * 1024; // 3MB
        if (file.size > maxSize) {
            setError('File size must be less than 3MB.');
            return;
        }

        setError(null);
        setImage(file);

        // Create preview URL
        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);

        // Cleanup memory when component unmounts or image changes
        return () => URL.revokeObjectURL(objectUrl);
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-white dark:bg-neutral-900 rounded-xl shadow-sm border border-gray-200 dark:border-neutral-800 p-6 md:p-8">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Crear Nueva Publicación</h1>

                {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Título</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-2 border border-gray-300 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white rounded-lg focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white transition-colors"
                            placeholder="Dale un título a tu publicación"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <CategorySelect
                        value={categoryId}
                        onChange={setCategoryId}
                    />

                    <TagInput
                        value={selectedTagIds}
                        onChange={setSelectedTagIds}
                    />

                    <div className="prose-container">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contenido</label>
                        <RichTextEditor
                            content={content}
                            onChange={setContent}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Imagen de Portada (Opcional)</label>
                        <div className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg transition-colors ${previewUrl ? 'border-black dark:border-white' : 'border-gray-300 dark:border-neutral-700 hover:border-black dark:hover:border-white'
                            }`}>
                            <div className="space-y-1 text-center w-full">
                                {previewUrl ? (
                                    <div className="relative">
                                        <img
                                            src={previewUrl}
                                            alt="Preview"
                                            className="mx-auto h-64 object-cover rounded-md shadow-sm"
                                        />
                                        <div className="mt-4 flex justify-center gap-4">
                                            <label htmlFor="file-upload" className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400">
                                                Cambiar
                                                <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/png, image/jpeg, image/webp" onChange={handleImageChange} />
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setImage(null);
                                                    setPreviewUrl(null);
                                                    setError(null);
                                                }}
                                                className="text-sm font-medium text-red-600 hover:text-red-500 dark:text-red-400"
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                                        <div className="flex text-sm text-gray-600 dark:text-gray-400 justify-center">
                                            <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-neutral-900 rounded-md font-medium text-black dark:text-white hover:underline focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-black dark:focus-within:ring-white">
                                                <span>Subir un archivo</span>
                                                <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/png, image/jpeg, image/webp" onChange={handleImageChange} />
                                            </label>
                                            <p className="pl-1">o arrastrar y soltar</p>
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-500">PNG, JPG, WEBP hasta 3MB</p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => navigate('/')}
                            className="px-6 py-2 border border-gray-300 dark:border-neutral-700 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors font-medium"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 px-6 py-2 bg-black dark:bg-white text-white dark:text-black rounded-lg hover:bg-neutral-800 dark:hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium shadow-sm"
                        >
                            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                            {loading ? 'Publicando...' : 'Publicar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
