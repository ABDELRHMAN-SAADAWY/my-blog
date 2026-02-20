import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import React from 'react';
import { ArrowRight, Clock, Tag } from 'lucide-react';
import CommentsSection from '@/components/CommentsSection';
import ShareButton from '@/components/ShareButton';
import MemorialSection from '@/components/MemorialSection';
import PostMarkdown from '@/components/PostMarkdown';

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const decodedSlug = decodeURIComponent(slug);

    // Use the secure server-side client
    const supabase = await createClient();

    const { data: post, error } = await supabase
        .from('posts')
        .select('*')
        .eq('slug', decodedSlug)
        .single();

    if (!post || error) {
        return (
            <div className="min-h-screen flex items-center justify-center text-amber-500 bg-transparent" dir="rtl">
                <div className="text-center p-12 bg-slate-900/50 backdrop-blur-xl rounded-[3rem] border border-white/10 shadow-[0_0_50px_rgba(251,191,36,0.1)]">
                    <h1 className="text-4xl font-extrabold mb-6 tracking-wide text-transparent bg-clip-text bg-gradient-to-l from-amber-200 to-amber-500">
                        المقال غير موجود
                    </h1>
                    <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-slate-800 rounded-full text-slate-300 hover:text-amber-400 border border-white/5 hover:border-amber-500/30 transition-all font-bold">
                        العودة للرئيسية <ArrowRight className="w-5 h-5 rtl:rotate-180" />
                    </Link>
                </div>
            </div>
        );
    }

    // Fetch comments for this post
    const { data: comments } = await supabase
        .from('comments')
        .select('*')
        .eq('post_id', post.id)
        .order('created_at', { ascending: false });

    // Determine the image to show (Hero)
    const heroImage = post.image_url || post.image || 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80';

    return (
        <div className="min-h-screen bg-transparent" dir="rtl">
            {/* Extended Hero Section */}
            <div className="h-[65vh] relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent z-10 transition-colors duration-500"></div>

                <img
                    src={heroImage}
                    alt={post.title}
                    className="w-full h-full object-cover transform scale-[1.03] group-hover:scale-100 transition-transform duration-[3s] ease-out origin-top"
                />

                {/* Hero Content Overlay */}
                <div className="absolute bottom-0 left-0 right-0 z-20 pb-32 pt-32 px-6 bg-gradient-to-t from-slate-950 to-transparent">
                    <div className="max-w-7xl mx-auto text-center md:text-right">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-slate-900/60 backdrop-blur-md rounded-full text-amber-400 text-sm font-bold tracking-widest border border-amber-500/20 mb-6 shadow-lg shadow-black/50">
                            <Tag className="w-3.5 h-3.5" />
                            {post.category || 'خواطر'}
                        </div>
                        <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white mb-6 drop-shadow-2xl leading-tight tracking-tight">
                            {post.title}
                        </h1>
                    </div>
                </div>
            </div>

            <article className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-30 -mt-20 pb-20">
                <div className="bg-slate-900/60 backdrop-blur-2xl rounded-[3rem] p-6 sm:p-10 md:p-16 shadow-2xl shadow-black border border-white/5 relative overflow-hidden">
                    {/* Inner glowing orb */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-900/20 rounded-full blur-[100px] pointer-events-none"></div>

                    <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-slate-400 mb-12 pb-8 border-b border-white/10 relative z-10">
                        <span className="flex items-center gap-2 bg-slate-800/80 px-5 py-2.5 rounded-full font-medium tracking-wide border border-white/5">
                            <Clock className="w-4 h-4 text-amber-500" />
                            {post.created_at ? new Date(post.created_at).toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'رمضان ١٤٤٧'}
                        </span>

                        <div className="flex items-center gap-3">
                            <ShareButton title={post.title} excerpt={post.content.substring(0, 100)} />
                        </div>
                    </div>

                    <div dir="auto" className="prose prose-invert prose-emerald prose-lg md:text-xl lg:text-2xl max-w-none text-slate-200 leading-[1.6] whitespace-pre-wrap font-medium relative z-10 tracking-wide text-start prose-p:text-start prose-headings:text-start prose-li:text-start prose-p:!my-1 prose-headings:!mt-6 prose-headings:!mb-3 prose-ul:!my-1 prose-ol:!my-1 prose-li:!my-0 prose-hr:!my-4 prose-img:rounded-3xl prose-img:shadow-2xl prose-img:!my-4 prose-a:text-amber-400 hover:prose-a:text-amber-300">
                        <PostMarkdown content={post.content} />
                    </div>

                    <MemorialSection />

                    <div className="mt-16 pt-12 border-t border-white/5 relative z-10">
                        <CommentsSection postId={post.id} initialComments={comments || []} />
                    </div>

                    <div className="mt-20 pt-10 border-t border-white/10 flex justify-between items-center relative z-10">
                        <Link
                            href="/"
                            className="group flex items-center gap-4 text-slate-300 font-bold text-lg hover:text-amber-400 transition-all px-6 py-4 rounded-2xl bg-slate-800/50 hover:bg-slate-800 border border-transparent hover:border-amber-500/30 hover:shadow-[0_0_20px_rgba(251,191,36,0.1)]"
                        >
                            <span className="bg-slate-950 p-2.5 rounded-full group-hover:bg-amber-500/20 text-slate-400 group-hover:text-amber-400 transition-colors border border-white/5 group-hover:border-transparent">
                                <ArrowRight className="w-5 h-5 rtl:rotate-180" />
                            </span>
                            العودة للرئيسية
                        </Link>
                    </div>
                </div>
            </article>
        </div>
    );
}
