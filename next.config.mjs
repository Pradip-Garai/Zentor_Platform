/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    transpilePackages: ['@clerk/nextjs'],
    images: {
        remotePatterns: [
        {
            protocol: 'https',
            hostname: 'images.clerk.com',
            port: '',
            pathname: '/**',
        },
        ],
    },
    experimental: {
        serverActions: true,
    },
    async redirects() {
        return [
        {
            source: '/dashboard',
            destination: '/dashboard/overview',
            permanent: true,
        },
        ];
    },
};

export default nextConfig;
