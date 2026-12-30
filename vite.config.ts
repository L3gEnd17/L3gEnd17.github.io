import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'prerender-bot-legal-pages',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const templatePath = path.resolve(distDir, 'index.html');
          const botsRoot = path.resolve(__dirname, 'src/data/bots');
          if (!fs.existsSync(templatePath) || !fs.existsSync(botsRoot)) {
            return;
          }

          const template = fs.readFileSync(templatePath, 'utf8');
          const escapeAttr = (value: string): string =>
            value
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;');

          const stripUnsafeHtml = (html: string): string =>
            html
              .replace(/<(script|style|iframe|object|embed|svg)\b[\s\S]*?<\/\1>/gi, '')
              .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
              .replace(/\s(href|src)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '');

          const SITE_ORIGIN = 'https://l3gend17.github.io';
          const ICON_CANDIDATES: ReadonlyArray<{ file: string; mime: string }> = [
            { file: 'icon.png', mime: 'image/png' },
            { file: 'icon.webp', mime: 'image/webp' },
            { file: 'icon.jpg', mime: 'image/jpeg' },
          ];

          const renderPage = (
            title: string,
            description: string,
            noscriptBody: string,
            icon?: { href: string; ogUrl: string; mime: string },
          ): string => {
            const safeTitle = escapeAttr(title);
            const safeDesc = escapeAttr(description);
            let html = template
              .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
              .replace(
                /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
                `<meta name="description" content="${safeDesc}" />`,
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
                `<meta property="og:title" content="${safeTitle}" />`,
              )
              .replace(
                /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
                `<meta property="og:description" content="${safeDesc}" />\n    ${
                  icon ? `<meta property="og:image" content="${escapeAttr(icon.ogUrl)}" />` : ''
                }`,
              )
              .replace(
                '<div id="root"></div>',
                `<div id="root"></div>\n    <noscript><main style="max-width:760px;margin:40px auto;padding:0 20px;line-height:1.65;">${noscriptBody}</main></noscript>`,
              );

            if (icon) {
              html = html
                .replace(
                  /<link\s+rel="icon"[^>]*\/?>/i,
                  `<link rel="icon" type="${icon.mime}" href="${escapeAttr(icon.href)}" />`,
                )
                .replace(
                  /<link\s+rel="apple-touch-icon"[^>]*\/?>/i,
                  `<link rel="apple-touch-icon" href="${escapeAttr(icon.href)}" />`,
                )
                .replace(
                  /<meta\s+name="twitter:card"\s+content="[^"]*"\s*\/?>/i,
                  '<meta name="twitter:card" content="summary" />',
                );
            }

            return html;
          };

          const writeRoute = (relPath: string, html: string): void => {
            const clean = relPath.replace(/^\/+|\/+$/g, '');
            const fileHtml = path.resolve(distDir, `${clean}.html`);
            const dirIndex = path.resolve(distDir, clean, 'index.html');
            fs.mkdirSync(path.dirname(fileHtml), {recursive: true});
            fs.mkdirSync(path.dirname(dirIndex), {recursive: true});
            fs.writeFileSync(fileHtml, html, 'utf8');
            fs.writeFileSync(dirIndex, html, 'utf8');
          };

          for (const entry of fs.readdirSync(botsRoot, {withFileTypes: true})) {
            if (!entry.isDirectory()) continue;
            const botDir = path.join(botsRoot, entry.name);
            const metaPath = path.join(botDir, 'meta.json');
            if (!fs.existsSync(metaPath)) continue;

            const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as {
              id?: string;
              name?: string;
              tagline?: string;
            };
            const id = (meta.id || entry.name).trim();
            const name = (meta.name || id).trim();
            const tagline = (meta.tagline || `${name} Discord bot documentation and legal pages.`).trim();
            if (!/^[a-z0-9-]+$/i.test(id)) continue;

            let botIcon: { href: string; ogUrl: string; mime: string } | undefined;
            for (const candidate of ICON_CANDIDATES) {
              const srcIcon = path.join(botDir, candidate.file);
              if (fs.existsSync(srcIcon)) {
                const distIcon = path.resolve(distDir, 'bots', id, candidate.file);
                fs.mkdirSync(path.dirname(distIcon), {recursive: true});
                fs.copyFileSync(srcIcon, distIcon);
                const href = `/bots/${id}/${candidate.file}`;
                botIcon = { href, ogUrl: `${SITE_ORIGIN}${href}`, mime: candidate.mime };
                break;
              }
            }

            writeRoute(
              `bots/${id}`,
              renderPage(
                `${name} — L3gEnd`,
                tagline,
                `<h1>${escapeAttr(name)}</h1><p>${escapeAttr(tagline)}</p>`,
                botIcon,
              ),
            );

            const termsPath = path.join(botDir, 'terms.html');
            if (fs.existsSync(termsPath)) {
              const termsBody = stripUnsafeHtml(fs.readFileSync(termsPath, 'utf8'));
              writeRoute(
                `bots/${id}/terms`,
                renderPage(
                  `${name} — Terms of Service | L3gEnd`,
                  `Terms of Service for the ${name} Discord bot by L3gEnd.`,
                  termsBody,
                  botIcon,
                ),
              );
            }

            const privacyPath = path.join(botDir, 'privacy.html');
            if (fs.existsSync(privacyPath)) {
              const privacyBody = stripUnsafeHtml(fs.readFileSync(privacyPath, 'utf8'));
              writeRoute(
                `bots/${id}/privacy`,
                renderPage(
                  `${name} — Privacy Policy | L3gEnd`,
                  `Privacy Policy for the ${name} Discord bot by L3gEnd.`,
                  privacyBody,
                  botIcon,
                ),
              );
            }

            const readmePath = path.join(botDir, 'README.md');
            if (fs.existsSync(readmePath)) {
              writeRoute(
                `bots/${id}/readme`,
                renderPage(
                  `${name} — README | L3gEnd`,
                  `Documentation and setup overview for the ${name} Discord bot by L3gEnd.`,
                  `<h1>${escapeAttr(name)} README</h1><p>${escapeAttr(tagline)}</p>`,
                  botIcon,
                ),
              );
            }
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
