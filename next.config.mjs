// STATIC_EXPORT=1 builds a fully static site for GitHub Pages (see
// .github/workflows/pages.yml). Server features are then emulated in the
// browser by lib/static-backend.ts. Without it, the normal server app builds.
const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === '1'
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ['*.trycloudflare.com', '*.loca.lt'],
  ...(isStaticExport ? { output: 'export', trailingSlash: true, basePath } : {}),
}

export default nextConfig
