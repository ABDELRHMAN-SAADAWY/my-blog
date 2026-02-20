import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import { Moon, Quote, Star, Layout } from 'lucide-react';
import ClientQuote from '@/components/ClientQuote';
import PostGrid from '@/components/PostGrid';
import SignOutButton from '@/components/SignOutButton';

// Force dynamic rendering to ensure fresh data
export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function getPosts() {
  const supabase = await createClient();

  const { data: posts, error } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching posts:', error);
    return [];
  }

  return posts?.map(post => ({
    ...post,
    image_url: post.image_url || post.image || 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', // Fallback image
    category: post.category || 'خواطر',
    date: post.created_at ? new Date(post.created_at).toLocaleDateString('ar-SA') : 'رمضان ١٤٤٧',
    excerpt: post.content ? post.content.substring(0, 100) + '...' : 'اقرأ المزيد...'
  })) || [];
}

export default async function Home() {
  const posts = await getPosts();

  // Check auth status
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen">
      {/* Header Section */}
      <header className="relative bg-transparent text-white overflow-hidden rounded-b-[4rem]">
        {/* Subtle glowing orbs */}
        <div className="absolute top-10 left-10 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute -bottom-20 right-10 w-80 h-80 bg-emerald-600/10 rounded-full blur-[100px] pointer-events-none"></div>

        <nav className="relative z-20 container mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-900/50 rounded-2xl backdrop-blur-md border border-white/5 shadow-[0_0_15px_rgba(251,191,36,0.15)] relative group cursor-default">
              <div className="absolute inset-0 bg-amber-400/20 rounded-2xl blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <Moon className="w-7 h-7 text-amber-400 fill-amber-400 relative z-10" />
              <Star className="w-3 h-3 text-amber-200 fill-amber-200 absolute top-2 right-2 animate-pulse" />
            </div>
            <span className="text-3xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-l from-amber-200 to-amber-500 drop-shadow-sm">
              خواطر رمضانية
            </span>
          </div>

          {/* Conditional Admin Area */}
          {user && (
            <div className="flex items-center gap-4">
              <Link href="/admin" className="px-6 py-2.5 bg-slate-900/50 hover:bg-slate-800 rounded-full text-sm font-bold tracking-wider backdrop-blur-md transition-all border border-white/10 hover:border-amber-500/30 hover:shadow-[0_0_20px_rgba(251,191,36,0.15)] hover:text-amber-400 active:scale-95 text-slate-300 flex items-center gap-2">
                <Layout className="w-4 h-4" />
                لوحة الإدارة
              </Link>
              <SignOutButton />
            </div>
          )}
        </nav>

        <div className="relative z-10 container mx-auto px-6 pt-16 pb-32 text-center">
          <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-slate-900/50 backdrop-blur-md border border-white/5 text-amber-200/80 mb-8 mx-auto shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <Quote className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-medium tracking-wider">نور على نور</span>
          </div>

          <div className="max-w-3xl mx-auto drop-shadow-lg">
            <ClientQuote />
          </div>

          <p className="text-slate-400/80 text-xl font-light mt-8 tracking-wide">تقبل الله منا ومنكم صالح الأعمال</p>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="container mx-auto px-6 -mt-16 relative z-30 pb-32">
        <PostGrid posts={posts} />
      </main>
    </div>
  );
}
