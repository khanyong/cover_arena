import { AtomicFontManifestPlugin } from './lib/dev/atomic-font-manifest.mjs';
import { PHASE_PRODUCTION_BUILD } from 'next/constants.js';
import { verifyV4PdfArtifact } from './lib/temsco/v4-pdf-artifact.mjs';
import { verifyPreNdaPdfArtifact } from './lib/temsco/pre-nda-pdf-artifact.mjs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack(config, { dev }) {
    if (dev) config.plugins.push(new AtomicFontManifestPlugin());
    return config;
  },
  devIndicators: false,
  outputFileTracingRoot: process.cwd(),
  turbopack: { root: process.cwd() },
  serverExternalPackages: ['@sparticuz/chromium', 'puppeteer-core'],
  outputFileTracingIncludes: {
    '/api/novel-book-epub': ['./assets/book-covers/**', './assets/book-fonts/**', './node_modules/@sparticuz/chromium/bin/**', './node_modules/katex/dist/katex.min.css', './node_modules/katex/dist/fonts/*.woff2'],
    '/api/temsco/equity-report': ['./private/temsco/equity-report.enc.json'],
    '/api/temsco/pre-nda-pdf': ['./public/temsco/pre-nda/pdf/manifest.json'],
    '/api/novel-book-pdf': [
      './assets/book-fonts/**',
      './node_modules/@sparticuz/chromium/bin/**',
      './node_modules/katex/dist/katex.min.css',
      './node_modules/katex/dist/fonts/*.woff2',
    ],
  },
};

export default function config(phase) {
  if (phase === PHASE_PRODUCTION_BUILD) {
    verifyV4PdfArtifact();
    verifyPreNdaPdfArtifact();
  }
  return nextConfig;
}
