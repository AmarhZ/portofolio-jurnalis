/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Alamat photo essay lama diarahkan ke Journalism.
  async redirects() {
    return [
      { source: "/photo-essays", destination: "/journalism", permanent: true },
      { source: "/photo-essays/:slug", destination: "/journalism/:slug", permanent: true },
    ];
  },
};
export default nextConfig;
