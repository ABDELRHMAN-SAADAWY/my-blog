'use client';

import { Share2 } from 'lucide-react';

interface ShareButtonProps {
    title: string;
    excerpt?: string;
}

export default function ShareButton({ title, excerpt = '' }: ShareButtonProps) {
    const handleShare = async () => {
        const url = window.location.href;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: title,
                    text: excerpt,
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
        <button
            onClick={handleShare}
            className="p-3 bg-slate-800/80 hover:bg-amber-500/20 rounded-full transition-all text-slate-300 hover:text-amber-400 border border-white/5 hover:border-amber-500/30 group"
            title="مشاركة"
        >
            <Share2 className="w-5 h-5 transition-transform group-hover:scale-110" />
        </button>
    );
}
