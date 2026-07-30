import type { Plugin } from 'vite';
import fs from 'fs';
import path from 'path';

/**
 * Vite plugin to handle content API:
 * - Prevents caching of markdown files
 * - Provides POST /api/content endpoint to save content
 * - Provides POST /api/images endpoint to upload images
 * - Provides GET/DELETE /api/explorations endpoint for exploration files
 *
 * Content structure:
 *   public/content/{categoryId}/{itemId}.md
 *   public/content/{categoryId}/_overview.md
 *   public/content/explorations/{slug}.md
 *   public/images/{categoryId}/{filename}
 */
export function contentApiPlugin(): Plugin {
    return {
        name: 'content-api',
        configureServer(server) {
            // Prevent caching of markdown content files
            server.middlewares.use((req, res, next) => {
                if (req.url?.startsWith('/content/') && req.url.endsWith('.md')) {
                    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
                    res.setHeader('Pragma', 'no-cache');
                    res.setHeader('Expires', '0');
                }
                next();
            });

            // POST /api/content { categoryId, itemId, content }
            // categoryId can include subdirectories (e.g., "explorations", "my-cat/_overview")
            server.middlewares.use('/api/content', async (req, res, next) => {
                if (req.method !== 'POST') { next(); return; }

                let body = '';
                req.on('data', chunk => { body += chunk.toString(); });
                req.on('end', () => {
                    try {
                        const { categoryId, itemId, content } = JSON.parse(body);
                        const contentDir = path.join(process.cwd(), 'public', 'content', ...categoryId.split('/').filter(Boolean));

                        if (!fs.existsSync(contentDir)) {
                            fs.mkdirSync(contentDir, { recursive: true });
                        }

                        const filePath = path.join(contentDir, `${itemId}.md`);
                        fs.writeFileSync(filePath, content, 'utf-8');
                        console.log(`[Content API] Saved: ${filePath}`);

                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ success: true, path: filePath }));
                    } catch (err) {
                        console.error('[Content API] Error:', err);
                        res.writeHead(500, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ success: false, error: String(err) }));
                    }
                });
            });

            // GET /api/explorations - list all exploration files
            // DELETE /api/explorations?slug=... - delete an exploration
            server.middlewares.use('/api/explorations', (req, res, next) => {
                const explorationsDir = path.join(process.cwd(), 'public', 'content', 'explorations');

                if (req.method === 'GET') {
                    try {
                        if (!fs.existsSync(explorationsDir)) {
                            res.writeHead(200, { 'Content-Type': 'application/json' });
                            res.end(JSON.stringify([]));
                            return;
                        }
                        const files = fs.readdirSync(explorationsDir).filter(f => f.endsWith('.md'));
                        const explorations = files.map(f => {
                            const slug = f.replace('.md', '');
                            const content = fs.readFileSync(path.join(explorationsDir, f), 'utf-8');
                            const questionMatch = content.match(/<!-- route: (.+?) -->/);
                            const dateMatch = content.match(/<!-- date: (.+?) -->/);
                            return {
                                slug,
                                question: questionMatch?.[1] || slug.replace(/-/g, ' '),
                                date: dateMatch?.[1] || null,
                            };
                        });
                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify(explorations));
                    } catch (err) {
                        res.writeHead(500, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ error: String(err) }));
                    }
                } else if (req.method === 'DELETE') {
                    const url = new URL(req.url || '', 'http://localhost');
                    const slug = url.searchParams.get('slug');
                    if (!slug) { res.writeHead(400); res.end(); return; }

                    try {
                        const filePath = path.join(explorationsDir, `${slug}.md`);
                        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ success: true }));
                    } catch (err) {
                        res.writeHead(500, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ error: String(err) }));
                    }
                } else {
                    next();
                }
            });

            // POST /api/images { categoryId, filename, data (base64), mimeType }
            server.middlewares.use('/api/images', (req, res, next) => {
                if (req.method !== 'POST') { next(); return; }

                let body = '';
                req.on('data', chunk => { body += chunk.toString(); });
                req.on('end', () => {
                    try {
                        const { categoryId, filename, data } = JSON.parse(body);
                        const imagesDir = path.join(process.cwd(), 'public', 'images', categoryId);

                        if (!fs.existsSync(imagesDir)) {
                            fs.mkdirSync(imagesDir, { recursive: true });
                        }

                        // Sanitize filename
                        const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
                        const filePath = path.join(imagesDir, safeName);
                        fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
                        console.log(`[Images API] Saved: ${filePath}`);

                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ success: true, path: `/images/${categoryId}/${safeName}` }));
                    } catch (err) {
                        console.error('[Images API] Error:', err);
                        res.writeHead(500, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ success: false, error: String(err) }));
                    }
                });
            });
        }
    };
}
