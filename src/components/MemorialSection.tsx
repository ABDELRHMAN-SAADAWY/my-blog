'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MemorialSection() {
    const [clicked, setClicked] = useState(false);

    return (
        <div className="relative bg-slate-950/40 rounded-[2.5rem] overflow-hidden py-12 px-6 border border-white/5 my-16 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            {/* Elegant Glow Lines & Background Flares */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent"></div>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/4 h-[2px] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"></div>

            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-t from-emerald-950/40 to-transparent pointer-events-none z-0"></div>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-amber-500/5 blur-[80px] rounded-full pointer-events-none"></div>

            <div className="container mx-auto text-center relative z-10 max-w-2xl">

                {/* Memorial Icon */}
                <div className="mb-6 mx-auto inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-900/80 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.15)] relative">
                    <div className="absolute inset-0 bg-amber-400/10 rounded-full blur-md"></div>
                    <span className="text-3xl relative z-10 drop-shadow-md">🤲</span>
                </div>

                {/* Memorial Text */}
                <h2 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-l from-amber-200 to-amber-500 mb-4 tracking-wide drop-shadow-sm">
                    صدقة جارية على روح والدي
                </h2>

                <p className="text-slate-300 font-medium leading-[2.2] text-lg md:text-xl mb-10 opacity-90 px-4">
                    اللهم اغفر له وارحمه وعافه واعف عنه وأكرم نزله ووسع مدخله.
                </p>

                {/* Interactive Ameen Button */}
                <div className="flex justify-center min-h-[56px]">
                    <AnimatePresence mode="wait">
                        {!clicked ? (
                            <motion.button
                                key="btn-ameen"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
                                onClick={() => setClicked(true)}
                                className="px-10 py-3 bg-gradient-to-r from-emerald-700 to-emerald-600 text-emerald-50 font-bold rounded-full shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_40px_rgba(16,185,129,0.4)] hover:border-emerald-400/50 hover:-translate-y-1 transition-all flex items-center justify-center gap-3 text-lg md:text-xl border border-emerald-500/30 group relative overflow-hidden"
                            >
                                <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>
                                <span className="relative z-20">اللهم آمين</span>
                            </motion.button>
                        ) : (
                            <motion.div
                                key="btn-success"
                                initial={{ opacity: 0, y: 10, scale: 0.8 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                                className="px-8 py-3.5 bg-slate-900 border border-amber-500/40 rounded-full shadow-[0_0_30px_rgba(251,191,36,0.2)] flex items-center justify-center gap-3 text-lg md:text-xl text-amber-400 font-bold"
                            >
                                <motion.span
                                    initial={{ opacity: 0, rotate: -45 }}
                                    animate={{ opacity: 1, rotate: 0 }}
                                    transition={{ delay: 0.2, duration: 0.5 }}
                                    className="text-amber-200"
                                >
                                    ✨
                                </motion.span>
                                تقبل الله.. جزاك الله خيراً
                                <motion.span
                                    initial={{ opacity: 0, rotate: 45 }}
                                    animate={{ opacity: 1, rotate: 0 }}
                                    transition={{ delay: 0.2, duration: 0.5 }}
                                    className="text-amber-200"
                                >
                                    ✨
                                </motion.span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
