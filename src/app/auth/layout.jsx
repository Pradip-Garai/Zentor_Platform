// 'use client';

export const metadata = {
  title: 'Authentication | Zentor',
  description: 'Sign in or create an account on Zentor platform',
};

export default function AuthLayout({ children }) {
  return (
    <div className="relative bg-black/70 min-h-screen mt-5">
      {/* Main content */}
      {children}
    </div>
  );
}
