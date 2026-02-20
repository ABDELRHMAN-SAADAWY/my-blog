'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/utils/supabase/client';
import { Send, MessageSquare, Loader2, User } from 'lucide-react';

interface Comment {
    id: number;
    post_id: number;
    author_name: string;
    content: string;
    created_at: string;
}

export default function CommentsSection({ postId, initialComments }: { postId: number, initialComments: Comment[] }) {
    const [comments, setComments] = useState<Comment[]>(initialComments);
    const [name, setName] = useState('');
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const supabase = createClient();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) return;

        const finalName = name.trim() ? name.trim() : 'زائر';

        setLoading(true);
        setError('');

        try {
            const { data, error: insertError } = await supabase
                .from('comments')
                .insert([{ post_id: postId, author_name: finalName, content }])
                .select('*')
                .single();

            if (insertError) throw insertError;

            // Optimistic update
            if (data) {
                setComments([data, ...comments]);
                setContent('');
                // Keep the name for convenience if the user wants to comment again
            }

        } catch (err: any) {
            setError('تعذر إرسال التعليق، يرجى المحاولة مرة أخرى.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-3">
                <MessageSquare className="w-6 h-6 text-amber-500" />
                <h3 className="text-3xl font-bold text-slate-100 drop-shadow-sm">التعليقات ({comments.length})</h3>
            </div>

            {/* Add Comment Form */}
            <form onSubmit={handleSubmit} className="bg-slate-900/50 backdrop-blur-xl rounded-2xl p-6 md:p-8 border border-white/5 shadow-2xl relative overflow-hidden group">
                <div className="absolute -top-32 -left-32 w-64 h-64 bg-amber-500/5 rounded-full blur-[80px] pointer-events-none"></div>

                {error && <p className="text-rose-400 text-sm mb-4 font-medium bg-rose-950/40 p-3 rounded-lg border border-rose-500/20">{error}</p>}

                <div className="space-y-4 relative z-10">
                    <div>
                        <label htmlFor="name" className="sr-only">الاسم</label>
                        <div className="relative">
                            <User className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-500/70" />
                            <input
                                id="name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="الاسم (اختياري)"
                                className="w-full pr-14 pl-5 py-3 bg-slate-950/50 border border-white/10 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all font-sans shadow-inner"
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="content" className="sr-only">التعليق</label>
                        <textarea
                            id="content"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="أضف تعليقك..."
                            required
                            rows={2}
                            className="w-full px-6 py-3 bg-slate-950/50 border border-white/10 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all font-sans resize-y shadow-inner text-base leading-relaxed"
                        />
                    </div>

                    <div className="flex justify-end pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-8 py-3 bg-gradient-to-r from-amber-600 to-amber-500 text-amber-950 font-black rounded-xl shadow-[0_0_20px_rgba(251,191,36,0.2)] hover:shadow-[0_0_30px_rgba(251,191,36,0.4)] hover:-translate-y-1 transition-all disabled:opacity-50 disabled:transform-none disabled:shadow-none flex items-center gap-3 relative overflow-hidden group/btn"
                        >
                            <div className="absolute inset-0 -translate-x-full group-hover/btn:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>
                            <span className="relative z-20 flex items-center gap-2 tracking-wide">
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 rtl:-scale-x-100" />}
                                إرسال التعليق
                            </span>
                        </button>
                    </div>
                </div>
            </form>

            {/* Comments List */}
            <div className="space-y-4">
                <AnimatePresence>
                    {comments.map((comment, index) => (
                        <motion.div
                            key={comment.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                            className="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-xl hover:bg-slate-900/60 transition-colors"
                        >
                            <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/5">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-slate-950 flex items-center justify-center border border-white/10 text-amber-400 font-bold text-base shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                                        {comment.author_name.charAt(0)}
                                    </div>
                                    <h4 className="text-lg font-bold text-slate-200 tracking-wide">{comment.author_name}</h4>
                                </div>
                                <span className="text-xs font-medium text-slate-500 tracking-wider">
                                    {new Date(comment.created_at).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' })}
                                </span>
                            </div>
                            <p className="text-slate-300 leading-[1.8] font-light whitespace-pre-wrap text-[15px] md:text-base">
                                {comment.content}
                            </p>
                        </motion.div>
                    ))}
                </AnimatePresence>
                {comments.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center p-12 bg-slate-900/30 rounded-[2rem] border border-white/5 shadow-inner"
                    >
                        <p className="text-slate-400 font-light tracking-wide text-lg">لا توجد تعليقات بعد، كن أول من يعلق!</p>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
