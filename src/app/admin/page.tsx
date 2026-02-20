'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { PenTool, Image as ImageIcon, Layout, Loader2, ArrowRight, LogOut, CheckCircle, XCircle, Trash2, Edit3, List } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PostMarkdown from '@/components/PostMarkdown';

export default function AdminPage() {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [category, setCategory] = useState('خواطر');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [posts, setPosts] = useState<any[]>([]);
    const [fetchingPosts, setFetchingPosts] = useState(true);
    const router = useRouter();
    const supabase = createClient();

    // Fetch Posts
    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        setFetchingPosts(true);
        const { data, error } = await supabase
            .from('posts')
            .select('*')
            .order('created_at', { ascending: false });

        if (!error && data) {
            setPosts(data);
        }
        setFetchingPosts(false);
    };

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

    const handlePost = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            let finalImageUrl = '';

            // 1. Upload Image if selected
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
            }

            // 2. Insert Post
            const { error } = await supabase
                .from('posts')
                .insert([{
                    title,
                    content,
                    image_url: finalImageUrl || null,
                    category,
                    slug: title.toLowerCase().replace(/ /g, '-')
                }]);

            if (error) throw error;
            setMessage('تم نشر المقال بنجاح!');

            // Reset Form (keep category?)
            setTitle('');
            setContent('');
            setImageFile(null);
            setImagePreview('');
            setCategory('خواطر');

            // Refresh posts
            fetchPosts();
        } catch (err: any) {
            setMessage(`خطأ: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (postId: number) => {
        if (!window.confirm('هل أنت متأكد من رغبتك في حذف هذا المقال بصورة نهائية؟')) return;

        try {
            const { error } = await supabase
                .from('posts')
                .delete()
                .eq('id', postId);

            if (error) throw error;

            setPosts(posts.filter(p => p.id !== postId));
            setMessage('تم حذف المقال بنجاح!');

            // Clear message after 3 seconds
            setTimeout(() => setMessage(''), 3000);
        } catch (err: any) {
            alert(`خطأ في الحذف: ${err.message}`);
        }
    };

    return (
        <div className="min-h-screen bg-transparent pb-32" dir="rtl">
            {/* Admin Header with Glassmorphism */}
            <header className="bg-slate-900/60 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-slate-800 rounded-xl border border-white/5 shadow-lg shadow-black/20">
                            <Layout className="w-5 h-5 text-amber-400" />
                        </div>
                        <h1 className="text-xl font-bold tracking-wide text-slate-200">لوحة التحكم</h1>
                    </div>
                    <div className="flex items-center gap-6">
                        <Link href="/" className="group flex items-center gap-2 text-sm text-slate-400 hover:text-amber-400 transition-colors font-semibold tracking-wider">
                            عرض المدونة
                            <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform group-hover:-translate-x-1" />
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
                <div className="bg-slate-900/60 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl shadow-black border border-white/10 overflow-hidden relative">

                    {/* Glowing effect inside the card */}
                    <div className="absolute -top-32 -right-32 w-96 h-96 bg-amber-500/5 rounded-full blur-[100px] pointer-events-none"></div>

                    <div className="bg-transparent px-10 py-8 border-b border-white/5 relative z-10">
                        <h2 className="text-3xl font-bold text-slate-100 flex items-center gap-3 drop-shadow-sm">
                            <PenTool className="w-7 h-7 text-amber-400" />
                            كتابة خاطرة جديدة
                        </h2>
                        <p className="text-slate-400 mt-2 mr-10 font-light tracking-wide">شارك خواطرك الرمضانية مع العالم</p>
                    </div>

                    <div className="p-10 relative z-10">
                        {message && (
                            <div className={`p-4 rounded-2xl mb-8 flex items-center gap-3 border backdrop-blur-md shadow-lg ${message.includes('خطأ') ? 'bg-rose-950/40 text-rose-200 border-rose-500/30' : 'bg-emerald-950/40 text-emerald-200 border-emerald-500/30'}`}>
                                {message.includes('خطأ') ? <XCircle className="w-5 h-5 text-rose-400" /> : <CheckCircle className="w-5 h-5 text-emerald-400" />}
                                <span className="font-semibold tracking-wide">{message}</span>
                            </div>
                        )}

                        <form onSubmit={handlePost} className="space-y-8">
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
                                        className="w-full px-5 py-4 rounded-2xl border border-white/10 focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 outline-none transition-all bg-slate-950/50 text-slate-200 placeholder-slate-600 shadow-inner"
                                        required
                                        placeholder="مثال: أهلاً رمضان..."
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
                                            className="w-full px-5 py-4 rounded-2xl border border-white/10 focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 outline-none transition-all bg-slate-950 text-slate-200 shadow-inner appearance-none cursor-pointer"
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
                                    صورة المقال (اختياري)
                                </label>
                                <div className="relative group">
                                    <input
                                        type="file"
                                        id="image"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="w-full px-4 py-3.5 pl-12 rounded-2xl border border-white/10 focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 outline-none transition-all bg-slate-950/50 text-slate-400 file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-emerald-900/50 file:text-emerald-300 hover:file:bg-emerald-800/60 shadow-inner cursor-pointer"
                                    />
                                    <p className="text-xs text-slate-500 mt-3 font-medium">اتركها فارغة للنشر بدون صورة (سيتم استخدام صورة افتراضية)</p>
                                </div>
                                {imagePreview && (
                                    <div className="mt-6 h-64 rounded-2xl overflow-hidden border border-white/10 bg-slate-950 relative group shadow-lg">
                                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover opacity-80" />
                                        <button
                                            type="button"
                                            onClick={() => { setImageFile(null); setImagePreview(''); }}
                                            className="absolute top-4 right-4 bg-rose-600 hover:bg-rose-500 text-white p-2 rounded-xl opacity-0 group-hover:opacity-100 transition-all text-xs px-4 py-2 shadow-[0_0_15px_rgba(225,29,72,0.5)] font-bold"
                                        >
                                            إزالة الصورة
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-4 pt-4 border-t border-white/10">
                                <label htmlFor="content-area" className="text-xl font-bold tracking-wide text-slate-200 flex items-center gap-2">
                                    <PenTool className="w-5 h-5 text-amber-400" />
                                    المحتوى والمحرر
                                </label>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 bg-slate-950/30 p-4 rounded-3xl border border-white/5">
                                    {/* Native Input Area */}
                                    <div className="flex flex-col gap-2">
                                        <div className="flex justify-between items-center px-2">
                                            <span className="text-amber-500 font-bold text-sm tracking-wider">الكتابة (Markdown)</span>
                                        </div>
                                        <textarea
                                            id="content-area"
                                            dir="auto"
                                            className="w-full h-[600px] p-5 bg-zinc-900/80 text-white font-mono border border-zinc-700/50 rounded-2xl focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 outline-none resize-y leading-relaxed shadow-inner"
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
                                    className="w-full md:w-auto md:min-w-[240px] py-4 px-10 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-500 text-amber-950 font-black text-lg shadow-[0_0_20px_rgba(251,191,36,0.2)] hover:shadow-[0_0_30px_rgba(251,191,36,0.4)] hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3 relative overflow-hidden group"
                                >
                                    {/* Shimmer effect */}
                                    <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>

                                    <span className="relative z-20 flex items-center gap-2">
                                        {loading ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                جاري النشر...
                                            </>
                                        ) : (
                                            'نشر الخاطرة'
                                        )}
                                    </span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* --- POSTS LIST --- */}
                <div className="mt-16 bg-slate-900/40 backdrop-blur-2xl rounded-[2.5rem] shadow-xl border border-white/5 overflow-hidden">
                    <div className="px-10 py-6 border-b border-white/5 bg-slate-900/60 flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-3 drop-shadow-sm">
                            <List className="w-6 h-6 text-amber-500" />
                            إدارة المقالات ({posts.length})
                        </h2>
                    </div>

                    <div className="p-10">
                        {fetchingPosts ? (
                            <div className="flex justify-center py-12">
                                <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
                            </div>
                        ) : posts.length === 0 ? (
                            <div className="text-center py-12 text-slate-400 bg-slate-900/30 rounded-3xl border border-white/5 font-light">
                                لا توجد مقالات منشورة بعد.
                            </div>
                        ) : (
                            <div className="grid gap-6">
                                {posts.map((post) => (
                                    <div key={post.id} className="bg-slate-900/60 border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:bg-slate-900/80 transition-colors shadow-inner">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className="px-3 py-1 bg-slate-950 text-amber-400 text-xs font-bold rounded-lg border border-amber-500/20">
                                                    {post.category || 'خواطر'}
                                                </span>
                                                <h3 className="text-xl font-bold text-slate-200">{post.title}</h3>
                                            </div>
                                            <p className="text-slate-400 text-sm line-clamp-1 font-light">
                                                {new Date(post.created_at).toLocaleDateString('ar-SA')} • {post.content.substring(0, 100)}...
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3 w-full md:w-auto">
                                            <Link
                                                href={`/admin/edit/${post.id}`}
                                                className="flex-1 text-center md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl border border-white/5 hover:border-emerald-500/30 hover:text-emerald-400 transition-all shadow-[0_4px_10px_rgba(0,0,0,0.3)] active:scale-95"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                                تعديل
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(post.id)}
                                                className="flex-1 text-center md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-rose-950/30 hover:bg-rose-900/60 text-rose-400 font-bold rounded-xl border border-rose-500/20 hover:border-rose-500/60 hover:text-rose-200 transition-all shadow-[0_4px_10px_rgba(244,63,94,0.1)] active:scale-95"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                                حذف
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
