'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { BookOpen, ChevronLeft, Calendar } from 'lucide-react';

interface Post {
    id: number;
    title: string;
    excerpt: string;
    category: string;
    date: string;
    slug: string;
    image_url: string;
}

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15
        }
    }
};

const item = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 60, damping: 15 } }
};

export default function PostGrid({ posts }: { posts: Post[] }) {
    if (posts.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="col-span-full text-center py-24 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl"
            >
                <p className="text-2xl text-slate-300 font-medium tracking-wide">لا توجد خواطر بعد، كن أول من يكتب...</p>
            </motion.div>
        );
    }

    const handleShare = async (e: React.MouseEvent, post: Post) => {
        e.preventDefault();
        e.stopPropagation();

        const url = `${window.location.origin}/posts/${post.slug}`;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: post.title,
                    text: post.excerpt,
                    url: url,
                });
            } catch (err) {
                console.log('Error sharing:', err);
            }
        } else {
            navigator.clipboard.writeText(url);
            alert('تم نسخ الرابط بنجاح!');
        }
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid gap-10 md:grid-cols-2 lg:grid-cols-3"
        >
            {posts.map((post) => (
                <motion.article
                    key={post.id}
                    variants={item}
                    className="group relative bg-white/5 backdrop-blur-md rounded-[2.5rem] overflow-hidden shadow-xl shadow-black/50 border border-white/10 hover:shadow-2xl hover:shadow-emerald-900/20 hover:border-amber-500/30 hover:-translate-y-2 transition-all duration-300 will-change-transform flex flex-col"
                >
                    {/* Dark Glassmorphism Shine Effect */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-20" />

                    {/* Make the entire card a Link */}
                    <Link href={`/posts/${post.slug}`} className="flex flex-col flex-grow relative z-10 outline-none">

                        {/* Image Container */}
                        <div className="relative h-64 overflow-hidden rounded-t-[2.5rem] flex-shrink-0">
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent z-10 opacity-90 transition-opacity group-hover:opacity-70" />
                            <img
                                src={post.image_url}
                                alt={post.title}
                                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
                            />

                            {/* Category Badge */}
                            <div className="absolute top-5 right-5 z-20">
                                <span className="px-5 py-2 bg-slate-900/80 backdrop-blur-md text-amber-400 text-xs font-bold rounded-full border border-amber-500/20 shadow-[0_0_10px_rgba(0,0,0,0.5)]">
                                    {post.category}
                                </span>
                            </div>
                        </div>

                        <div className="p-8 pb-10 flex flex-col flex-grow relative z-20 -mt-12">

                            <div className="flex items-center gap-4 text-xs text-amber-200/70 mb-5 font-medium">
                                <span className="flex items-center gap-1.5 bg-slate-900/50 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/5">
                                    <Calendar className="w-3.5 h-3.5 text-amber-400/80" />
                                    {post.date}
                                </span>
                                <span className="flex items-center gap-1.5 bg-slate-900/50 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/5">
                                    <BookOpen className="w-3.5 h-3.5 text-amber-400/80" />
                                    اقرأ
                                </span>
                            </div>

                            <h2 className="text-2xl font-bold text-slate-100 mb-4 leading-normal group-hover:text-amber-400 transition-colors drop-shadow-md">
                                {post.title}
                            </h2>

                            <p className="text-slate-400 leading-relaxed mb-8 flex-grow text-base line-clamp-3 font-light">
                                {post.excerpt}
                            </p>

                            <div className="flex items-center justify-between pt-6 border-t border-white/10 mt-auto relative z-10">
                                <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-800/50 text-amber-400 group-hover:bg-amber-500 group-hover:text-slate-950 group-hover:shadow-[0_0_15px_rgba(251,191,36,0.4)] transition-all duration-300 border border-white/5 group-hover:border-transparent">
                                    <ChevronLeft className="w-6 h-6 ml-0.5" />
                                </span>

                                {/* Share Button - With stopPropagation to prevent Link click */}
                                <button
                                    onClick={(e) => handleShare(e, post)}
                                    className="text-xs text-slate-500 font-bold hover:text-amber-400 transition-colors uppercase tracking-widest px-4 py-2 relative z-30"
                                >
                                    مشاركة
                                </button>
                            </div>
                        </div>
                    </Link>
                </motion.article>
            ))}
        </motion.div>
    );
}
