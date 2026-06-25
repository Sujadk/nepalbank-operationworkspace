/** @type {import('next').NextConfig} */
const nextConfig = {
  // Ensure the file-based JSON data is bundled into serverless functions
  // (Vercel / Next.js output file tracing) so pages render with data in
  // production. Without this, dynamic fs reads of /data return nothing.
  experimental: {
    outputFileTracingIncludes: {
      '/**/*': ['./data/**/*'],
    },
  },
}

export default nextConfig
