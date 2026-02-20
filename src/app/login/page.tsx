'use client';

import { useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { Moon, Key, Mail, Loader2, Link as LinkIcon, Star } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();
    const supabase = createClient();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (signInError) {
            setError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
            setLoading(false);
        } else {
            router.push('/admin');
            router.refresh();
        }
    };

    return (
        <div className="min-h-screen bg-transparent flex items-center justify-center p-6" dir="rtl">

            {/* Ambient Background Glows */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-emerald-900/20 rounded-full blur-[150px]"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} // smooth spring-like curve
                className="w-full max-w-md relative z-10"
            >
                <div className="bg-slate-900/60 backdrop-blur-2xl border border-white/10 p-8 sm:p-12 rounded-[3rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden relative">

                    {/* Inner glowing orb */}
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-amber-500/10 rounded-full blur-[80px] pointer-events-none"></div>

                    <div className="flex flex-col items-center mb-10 relative z-10">
                        <div className="relative group cursor-default mb-6">
                            <div className="absolute inset-0 bg-amber-400/20 rounded-2xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <div className="w-20 h-20 bg-slate-800/80 rounded-3xl flex items-center justify-center shadow-inner border border-white/10 backdrop-blur-xl relative z-10">
                                <Moon className="w-10 h-10 text-amber-400 fill-amber-400 drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]" />
                                <Star className="w-4 h-4 text-amber-200 fill-amber-200 absolute top-4 right-4 animate-pulse" />
                            </div>
                        </div>
                        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-l from-amber-200 to-amber-500 mb-2 tracking-wide">تسجيل الدخول</h1>
                        <p className="text-slate-400 text-sm font-light tracking-widest">لوحة إدارة خواطر رمضانية</p>
                    </div>

                    {error && (
                        <div className="mb-8 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-200 text-sm font-medium flex items-center gap-3 backdrop-blur-md">
                            <div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]"></div>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-6 relative z-10">
                        <div className="space-y-3">
                            <label className="text-sm font-bold tracking-wide text-slate-300 flex items-center gap-2">
                                <Mail className="w-4 h-4 text-amber-500/70" /> البريد الإلكتروني
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full px-5 py-4 bg-slate-950/50 border border-white/10 rounded-2xl text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all font-sans shadow-inner"
                                placeholder="admin@example.com"
                                dir="ltr"
                            />
                        </div>

                        <div className="space-y-3">
                            <label className="text-sm font-bold tracking-wide text-slate-300 flex items-center gap-2">
                                <Key className="w-4 h-4 text-amber-500/70" /> كلمة المرور
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full px-5 py-4 bg-slate-950/50 border border-white/10 rounded-2xl text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all font-sans shadow-inner"
                                placeholder="••••••••"
                                dir="ltr"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 mt-4 px-8 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-500 text-amber-950 font-black tracking-wide text-lg shadow-[0_0_20px_rgba(251,191,36,0.2)] hover:shadow-[0_0_30px_rgba(251,191,36,0.4)] hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3 relative overflow-hidden group"
                        >
                            {/* Shimmer effect */}
                            <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>

                            <span className="relative z-20 flex items-center gap-2">
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        جاري الدخول...
                                    </>
                                ) : (
                                    'الدخول للوحة التحكم'
                                )}
                            </span>
                        </button>
                    </form>

                    <div className="mt-10 text-center relative z-10 pt-8 border-t border-white/5">
                        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium tracking-wider text-slate-400 hover:text-amber-400 transition-colors">
                            <LinkIcon className="w-4 h-4" />
                            العودة للمدونة
                        </Link>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
