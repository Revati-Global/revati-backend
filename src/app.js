import express from 'express';
import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import cors from 'cors';
import { corsOptions } from './config/cors.js';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { healthCheck } from './controllers/health.controller.js';
import { generateSitemap } from './controllers/sitemap.controller.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../public');

const app = express();

// Trust reverse proxy (needed for accurate client IP resolution behind Vercel / Nginx)
app.set('trust proxy', 1);

// Middleware - Strict CORS configuration & preflight OPTIONS handling
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// JSON & URL-encoded body limits (max 1MB for serverless safety)
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Root server health checks
app.get(['/', '/health', '/ping'], healthCheck);

// Favicon routes for API domain (prevents browser 404s and brands api.revatiglobal.com)
app.get(['/favicon.ico', '/favicon.png'], (req, res) => {
    const isIco = req.path.endsWith('.ico');
    const filePath = path.join(publicDir, isIco ? 'favicon.ico' : 'favicon.png');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    if (fs.existsSync(filePath)) {
        res.type(isIco ? 'image/x-icon' : 'image/png');
        return res.send(fs.readFileSync(filePath));
    }
    res.type('image/svg+xml');
    return res.send(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#645394"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="800" font-size="28">RG</text></svg>`);
});

// Root sitemap.xml endpoint (search engines)
app.get(['/sitemap.xml', '/sitemap'], generateSitemap);

// API Routes
app.use('/api', apiRoutes);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        result: 'error',
        message: `Cannot ${req.method} ${req.originalUrl}`
    });
});

// Global Error Handler
app.use(errorHandler);

export default app;
