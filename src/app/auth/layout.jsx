// 'use client';

export const metadata = {
  title: 'Authentication | Zentor',
  description: 'Sign in or create an account on Zentor platform',
};

export default function AuthLayout({ children }) {
  return (
    <div className="relative bg-black/70 min-h-screen mt-5">
      {/* Decorative background elements */}
      <div className="fixed inset-0 -z-10 opacity-30">
        <div className="absolute inset-0 bg-grid-white/10" />
        <div className="absolute left-0 top-1/4 -translate-x-1/2 w-[500px] h-[500px] bg-purple-500/30 rounded-full blur-3xl" />
        <div className="absolute right-0 bottom-1/4 translate-x-1/2 w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-3xl" />
      </div>
      
      {/* Main content */}
      {children}
    </div>
  );
}
