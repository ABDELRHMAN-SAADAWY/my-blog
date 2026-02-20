'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Edit3, Image as ImageIcon, Layout, Loader2, ArrowRight, ArrowLeft, LogOut, CheckCircle, XCircle, PenTool } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import PostMarkdown from '@/components/PostMarkdown';

export default function EditPostPage() {
    const params = useParams();
    const postId = params.id as string;

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [existingImageUrl, setExistingImageUrl] = useState<string>('');
    const [category, setCategory] = useState('خواطر');
    const [loading, setLoading] = useState(false);
    const [initialFetchLoading, setInitialFetchLoading] = useState(true);
    const [message, setMessage] = useState('');
    const router = useRouter();
    const supabase = createClient();

    // Fetch initial post data
    useEffect(() => {
        const fetchPost = async () => {
            if (!postId) return;
            try {
                const { data, error } = await supabase
                    .from('posts')
                    .select('*')
                    .eq('id', postId)
                    .single();

                if (error) throw error;
                if (data) {
                    setTitle(data.title);
                    setContent(data.content);
                    setCategory(data.category || 'خواطر');
                    if (data.image_url) {
                        setExistingImageUrl(data.image_url);
                        setImagePreview(data.image_url);
                    }
                }
            } catch (err: any) {
                setMessage(`تعذر جلب بيانات المقال: ${err.message}`);
            } finally {
                setInitialFetchLoading(false);
            }
        };

        fetchPost();
    }, [postId, supabase]);

    // Handle File Selection
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/login');
        router.refresh();
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            let finalImageUrl = existingImageUrl;

            // 1. Upload NEW Image if selected
            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop();
                const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
                const filePath = `${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('blog-images')
                    .upload(filePath, imageFile);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('blog-images')
                    .getPublicUrl(filePath);

                finalImageUrl = publicUrl;
            } else if (imagePreview === '') {
                // If they explicitly removed the image
                finalImageUrl = '';
            }

            // 2. Update Post
            const { error } = await supabase
                .from('posts')
                .update({
                    title,
                    content,
                    image_url: finalImageUrl || null,
                    category,
                    slug: title.toLowerCase().replace(/ /g, '-')
                })
                .eq('id', postId);

            if (error) throw error;

            setMessage('تم تحديث المقال بنجاح!');
            setTimeout(() => {
                router.push('/admin');
            }, 1500);

        } catch (err: any) {
            setMessage(`خطأ: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    if (initialFetchLoading) {
        return (
            <div className="min-h-screen bg-transparent flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-transparent pb-32" dir="rtl">
            {/* Admin Header with Glassmorphism */}
            <header className="bg-slate-900/60 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-slate-800 rounded-xl border border-white/5 shadow-lg shadow-black/20">
                            <Layout className="w-5 h-5 text-amber-400" />
                        </div>
                        <h1 className="text-xl font-bold tracking-wide text-slate-200">تعديل المقال</h1>
                    </div>
                    <div className="flex items-center gap-6">
                        <Link href="/admin" className="group flex items-center gap-2 text-sm text-slate-400 hover:text-amber-400 transition-colors font-semibold tracking-wider">
                            <ArrowRight className="w-4 h-4 rtl:-rotate-180 transition-transform group-hover:translate-x-1" />
                            العودة للوحةควบคุม
                        </Link>
                        <button
                            onClick={handleSignOut}
                            className="flex items-center gap-2 text-sm font-semibold tracking-wider text-rose-400 hover:text-rose-200 bg-rose-950/30 hover:bg-rose-900/40 px-5 py-2.5 rounded-full transition-all border border-rose-500/20 hover:border-rose-400/40 hover:shadow-[0_0_15px_rgba(244,63,94,0.15)]"
                        >
                            تسجيل الخروج
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-4xl mx-auto px-6 py-12">
                <div className="bg-slate-900/60 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl shadow-black border border-emerald-500/20 overflow-hidden relative">

                    {/* Glowing effect inside the card */}
                    <div className="absolute -top-32 -right-32 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none"></div>

                    <div className="bg-transparent px-10 py-8 border-b border-white/5 relative z-10">
                        <h2 className="text-3xl font-bold text-slate-100 flex items-center gap-3 drop-shadow-sm">
                            <Edit3 className="w-7 h-7 text-emerald-400" />
                            تعديل الخاطرة
                        </h2>
                    </div>

                    <div className="p-10 relative z-10">
                        {message && (
                            <div className={`p-4 rounded-2xl mb-8 flex items-center gap-3 border backdrop-blur-md shadow-lg ${message.includes('خطأ') || message.includes('تعذر') ? 'bg-rose-950/40 text-rose-200 border-rose-500/30' : 'bg-emerald-950/40 text-emerald-200 border-emerald-500/30'}`}>
                                {message.includes('خطأ') || message.includes('تعذر') ? <XCircle className="w-5 h-5 text-rose-400" /> : <CheckCircle className="w-5 h-5 text-emerald-400" />}
                                <span className="font-semibold tracking-wide">{message}</span>
                            </div>
                        )}

                        <form onSubmit={handleUpdate} className="space-y-8">
                            <div className="grid md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label htmlFor="title" className="text-sm font-bold tracking-wide text-slate-300">
                                        عنوان الخاطرة
                                    </label>
                                    <input
                                        type="text"
                                        id="title"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="w-full px-5 py-4 rounded-2xl border border-white/10 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none transition-all bg-slate-950/50 text-slate-200 placeholder-slate-600 shadow-inner"
                                        required
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label htmlFor="category" className="text-sm font-bold tracking-wide text-slate-300">
                                        التصنيف
                                    </label>
                                    <div className="relative">
                                        <select
                                            id="category"
                                            value={category}
                                            onChange={(e) => setCategory(e.target.value)}
                                            className="w-full px-5 py-4 rounded-2xl border border-white/10 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none transition-all bg-slate-950 text-slate-200 shadow-inner appearance-none cursor-pointer"
                                        >
                                            <option value="خواطر" className="bg-slate-900">خواطر</option>
                                            <option value="دروس" className="bg-slate-900">دروس</option>
                                            <option value="ملخصات" className="bg-slate-900">ملخصات</option>
                                            <option value="أدعية" className="bg-slate-900">أدعية</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label htmlFor="image" className="text-sm font-bold tracking-wide text-slate-300 flex items-center gap-2">
                                    <ImageIcon className="w-4 h-4 text-emerald-400" />
                                    تغيير صورة المقال
                                </label>
                                <div className="relative group">
                                    <input
                                        type="file"
                                        id="image"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="w-full px-4 py-3.5 pl-12 rounded-2xl border border-white/10 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none transition-all bg-slate-950/50 text-slate-400 file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-emerald-900/50 file:text-emerald-300 hover:file:bg-emerald-800/60 shadow-inner cursor-pointer"
                                    />
                                    <p className="text-xs text-slate-500 mt-3 font-medium">اتركها كما هي للحفاظ على الصورة السابقة.</p>
                                </div>
                                {imagePreview && (
                                    <div className="mt-6 h-64 rounded-2xl overflow-hidden border border-white/10 bg-slate-950 relative group shadow-lg">
                                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover opacity-80" />
                                        <button
                                            type="button"
                                            onClick={() => { setImageFile(null); setImagePreview(''); setExistingImageUrl(''); }}
                                            className="absolute top-4 right-4 bg-rose-600 hover:bg-rose-500 text-white p-2 rounded-xl opacity-0 group-hover:opacity-100 transition-all text-xs px-4 py-2 shadow-[0_0_15px_rgba(225,29,72,0.5)] font-bold"
                                        >
                                            إزالة الصورة
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-4 pt-4 border-t border-white/10">
                                <label htmlFor="content-area" className="text-xl font-bold tracking-wide text-slate-200 flex items-center gap-2">
                                    <PenTool className="w-5 h-5 text-emerald-400" />
                                    المحتوى والمحرر
                                </label>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 bg-slate-950/30 p-4 rounded-3xl border border-white/5">
                                    {/* Native Input Area */}
                                    <div className="flex flex-col gap-2">
                                        <div className="flex justify-between items-center px-2">
                                            <span className="text-emerald-500 font-bold text-sm tracking-wider">الكتابة (Markdown)</span>
                                        </div>
                                        <textarea
                                            id="content-area"
                                            dir="auto"
                                            className="w-full h-[600px] p-5 bg-zinc-900/80 text-white font-mono border border-zinc-700/50 rounded-2xl focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 outline-none resize-y leading-relaxed shadow-inner"
                                            value={content}
                                            onChange={(e) => setContent(e.target.value)}
                                            placeholder="اكتب المحتوى هنا... (يمكنك استخدام Markdown)"
                                            required
                                        />
                                    </div>

                                    {/* Live Preview Area */}
                                    <div className="flex flex-col gap-2">
                                        <div className="flex justify-between items-center px-2">
                                            <span className="text-emerald-400 font-bold text-sm tracking-wider">المعاينة المباشرة</span>
                                        </div>
                                        <div className="w-full h-[600px] p-6 bg-slate-900/50 border border-slate-700/50 rounded-2xl overflow-y-auto elegant-scrollbar shadow-inner backdrop-blur-sm">
                                            <div dir="auto" className="prose prose-invert prose-emerald prose-lg md:text-xl lg:text-2xl max-w-none text-slate-200 leading-[1.6] whitespace-pre-wrap font-medium relative z-10 tracking-wide text-start prose-p:text-start prose-headings:text-start prose-li:text-start prose-p:!my-1 prose-headings:!mt-6 prose-headings:!mb-3 prose-ul:!my-1 prose-ol:!my-1 prose-li:!my-0 prose-hr:!my-4 prose-img:rounded-3xl prose-img:shadow-2xl prose-img:!my-4 prose-a:text-amber-400 hover:prose-a:text-amber-300">
                                                <PostMarkdown content={content} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-8 border-t border-white/10">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full md:w-auto md:min-w-[240px] py-4 px-10 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-emerald-950 font-black text-lg shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3 relative overflow-hidden group"
                                >
                                    <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>
                                    <span className="relative z-20 flex items-center gap-2">
                                        {loading ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                جاري الحفظ...
                                            </>
                                        ) : (
                                            'حفظ التعديلات'
                                        )}
                                    </span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
