import type { Metadata } from 'next';
import { Cairo } from 'next/font/google';
import './globals.css';

const cairo = Cairo({
  subsets: ['arabic'],
  weight: ['200', '300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-cairo',
});

export const metadata: Metadata = {
  title: 'خواطر رمضانية | Ramadan Reflections',
  description: 'رحلة إيمانية يومية في شهر الخير.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} scroll-smooth`}>
      <body className="font-sans antialiased bg-slate-950 text-slate-200 selection:bg-amber-500/30 selection:text-amber-200 overflow-x-hidden min-h-screen relative">
        {/* Fixed Starry Night & Islamic Geometric Background */}
        <div className="fixed inset-0 z-[-2] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950 via-slate-950 to-slate-950"></div>

        {/* Subtle geometric overlay */}
        <div
          className="fixed inset-0 z-[-1] opacity-[0.03] pointer-events-none mix-blend-screen"
          style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/arabesque.png')" }}
        ></div>

        {/* Floating Stars/Particles effect mapping */}
        <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
          <div className="absolute top-[10%] left-[20%] w-1 h-1 bg-amber-200 rounded-full shadow-[0_0_10px_2px_rgba(251,191,36,0.3)] animate-pulse"></div>
          <div className="absolute top-[30%] right-[15%] w-1.5 h-1.5 bg-amber-100 rounded-full shadow-[0_0_12px_2px_rgba(251,191,36,0.4)] animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-[60%] left-[10%] w-1 h-1 bg-amber-300 rounded-full shadow-[0_0_8px_2px_rgba(251,191,36,0.2)] animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-[80%] right-[25%] w-2 h-2 bg-amber-100 rounded-full shadow-[0_0_15px_3px_rgba(251,191,36,0.5)] animate-pulse" style={{ animationDelay: '0.5s' }}></div>
        </div>

        <div className="flex flex-col min-h-screen relative z-0">
          {children}
          <footer className="py-12 mt-20 relative border-t border-white/5 bg-slate-950/50 backdrop-blur-xl">
            {/* Decorative glow line */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-[1px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"></div>

            <div className="container mx-auto px-6 text-center">
              <p className="text-slate-400 font-light tracking-wider">
                © {new Date().getFullYear()} <span className="text-amber-500 font-bold">خواطر رمضانية</span>
              </p>
              <p className="text-sm text-slate-500 mt-2 font-light">تقبل الله منا ومنكم صالح الأعمال</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
