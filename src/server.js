import app from './app.js';
import { config } from './config/env.js';
import { pool, query } from './config/db.js';

const PORT = config.port;
const KEEPALIVE_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours

// Test DB connection before listening
async function startServer() {
    try {
        const client = await pool.connect();
        console.log('Successfully connected to Supabase PostgreSQL database.');
        client.release();

        // 24-hour background keep-alive heartbeat for standalone Node deployments
        // (Production Vercel deployments use /api/cron/keepalive in vercel.json)
        const keepaliveTimer = setInterval(async () => {
            try {
                await query('SELECT 1 AS alive;');
                console.log(`[Keepalive] DB heartbeat executed at ${new Date().toISOString()}`);
            } catch (err) {
                console.warn('[Keepalive] DB heartbeat failed:', err.message);
            }
        }, KEEPALIVE_INTERVAL_MS);
        keepaliveTimer.unref();

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Revati Global API Server is running on port ${PORT}`);
            console.log(`Environment: ${config.nodeEnv}`);
            console.log(`API Base URL: http://localhost:${PORT}/api`);
        });
    } catch (err) {
        console.error('Failed to connect to the database:', err.message);
        process.exit(1);
    }
}

startServer();
