'use client';

import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

export default function SignOutButton() {
    const router = useRouter();
    const supabase = createClient();

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.refresh(); // Refresh current page to hide buttons
    };

    return (
        <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-5 py-2.5 bg-rose-950/30 hover:bg-rose-900/40 rounded-full text-sm font-bold tracking-wider backdrop-blur-md transition-all border border-rose-500/20 hover:border-rose-400/40 hover:shadow-[0_0_15px_rgba(244,63,94,0.15)] active:scale-95 text-rose-400 hover:text-rose-300"
        >
            تسجيل الخروج
            <LogOut className="w-4 h-4" />
        </button>
    );
}
