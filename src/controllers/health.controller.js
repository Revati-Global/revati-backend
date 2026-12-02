import { query } from '../config/db.js';
import { config } from '../config/env.js';
import { getPublicStorageUrl } from '../helpers/storage.js';

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderStatusHtml(payload) {
    const isOk = payload.status === 'ok';
    const logoUrl = getPublicStorageUrl('branding/logo-full.png', 'branding');
    const siteUrl = config.siteUrl || 'https://revatiglobal.com';
    const adminUrl = (process.env.ADMIN_URL || 'https://admin.revatiglobal.com').trim().replace(/\/$/, '');
    const region = process.env.VERCEL_REGION || 'bom1';
    const statusLabel = isOk ? 'Operational' : 'Degraded';
    const dbLabel = isOk ? 'Connected' : 'Disconnected';
    const latencyDisplay = payload.latencyMs !== undefined ? `${payload.latencyMs} ms` : 'Unavailable';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Revati Global API — System Status</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&family=Space+Grotesk:wght@500;600&display=swap" rel="stylesheet" />
  <style>
    :root {
      --violet: #645394;
      --violet-hover: #524378;
      --charcoal: #35313B;
      --white: #FFFFFF;
      --lavender: #F2F1F5;
      --cool-grey: #D9DDE3;
      --ok-bg: #ECFDF5;
      --ok-text: #065F46;
      --ok-border: #A7F3D0;
      --err-bg: #FEF2F2;
      --err-text: #991B1B;
      --err-border: #FECACA;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: var(--white);
      color: var(--charcoal);
      line-height: 1.55;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .topbar {
      background-color: var(--charcoal);
      color: var(--white);
      padding: 10px 24px;
      font-family: 'Space Grotesk', monospace;
      font-size: 12px;
      letter-spacing: 0.04em;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .topbar span { opacity: 0.9; }
    header {
      border-bottom: 1px solid var(--cool-grey);
      background-color: var(--white);
      padding: 18px 24px;
    }
    .header-inner {
      max-width: 1040px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 14px;
      text-decoration: none;
      color: var(--charcoal);
    }
    .brand img {
      height: 44px;
      width: auto;
      object-fit: contain;
    }
    .brand-fallback {
      font-family: 'Manrope', sans-serif;
      font-weight: 800;
      font-size: 18px;
      letter-spacing: 0.02em;
      color: var(--violet);
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 10px 16px;
      min-height: 40px;
      border-radius: 10px;
      font-family: 'Manrope', sans-serif;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease;
      border: 1px solid var(--cool-grey);
      background: var(--white);
      color: var(--charcoal);
    }
    .btn:hover { background: var(--lavender); border-color: var(--violet); }
    .btn-primary {
      background: var(--violet);
      border-color: var(--violet);
      color: var(--white);
    }
    .btn-primary:hover { background: var(--violet-hover); border-color: var(--violet-hover); }
    main {
      max-width: 1040px;
      width: 100%;
      margin: 0 auto;
      padding: 40px 24px 56px;
      flex: 1;
    }
    .hero-card {
      background: var(--lavender);
      border: 1px solid var(--cool-grey);
      border-left: 5px solid var(--violet);
      border-radius: 16px;
      padding: 28px 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;
      margin-bottom: 28px;
    }
    .eyebrow {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--violet);
      margin-bottom: 6px;
    }
    h1 {
      font-family: 'Manrope', sans-serif;
      font-weight: 800;
      font-size: clamp(24px, 3vw, 32px);
      color: var(--charcoal);
      line-height: 1.2;
    }
    .subtitle {
      font-size: 14px;
      color: #524E5B;
      margin-top: 6px;
      max-width: 60ch;
    }
    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: 999px;
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 600;
      font-size: 14px;
      border: 1px solid ${isOk ? 'var(--ok-border)' : 'var(--err-border)'};
      background: ${isOk ? 'var(--ok-bg)' : 'var(--err-bg)'};
      color: ${isOk ? 'var(--ok-text)' : 'var(--err-text)'};
      white-space: nowrap;
    }
    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: ${isOk ? '#10B981' : '#EF4444'};
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }
    .stat-card {
      background: var(--white);
      border: 1px solid var(--cool-grey);
      border-radius: 14px;
      padding: 20px 22px;
    }
    .stat-label {
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #6B6675;
      margin-bottom: 8px;
    }
    .stat-value {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 22px;
      font-weight: 600;
      color: var(--charcoal);
    }
    .stat-value.accent { color: var(--violet); }
    .stat-meta {
      font-size: 12px;
      color: #6B6675;
      margin-top: 4px;
    }
    .section-box {
      background: var(--white);
      border: 1px solid var(--cool-grey);
      border-radius: 16px;
      overflow: hidden;
    }
    .section-head {
      background: var(--lavender);
      border-bottom: 1px solid var(--cool-grey);
      padding: 16px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .section-head h2 {
      font-family: 'Manrope', sans-serif;
      font-size: 16px;
      font-weight: 700;
      color: var(--charcoal);
    }
    .section-head span {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 12px;
      color: var(--violet);
      font-weight: 600;
    }
    .endpoint-list { list-style: none; }
    .endpoint-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 24px;
      border-bottom: 1px solid var(--cool-grey);
      flex-wrap: wrap;
    }
    .endpoint-row:last-child { border-bottom: none; }
    .endpoint-left {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .method {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 6px;
      background: var(--lavender);
      color: var(--violet);
      border: 1px solid var(--cool-grey);
    }
    .path {
      font-family: 'Space Grotesk', monospace;
      font-size: 13px;
      font-weight: 600;
      color: var(--charcoal);
    }
    .desc {
      font-size: 13px;
      color: #6B6675;
    }
    .error-banner {
      background: var(--err-bg);
      border: 1px solid var(--err-border);
      color: var(--err-text);
      border-radius: 12px;
      padding: 14px 18px;
      margin-bottom: 24px;
      font-size: 13px;
      font-family: 'Space Grotesk', monospace;
    }
    footer {
      border-top: 1px solid var(--cool-grey);
      background: var(--lavender);
      padding: 18px 24px;
      text-align: center;
      font-size: 12px;
      color: #524E5B;
    }
  </style>
</head>
<body>
  <div class="topbar">
    <span>REVATI GLOBAL &bull; API GATEWAY</span>
    <span>Modern Engineering. Reliable Solutions.</span>
  </div>

  <header>
    <div class="header-inner">
      <a href="/" class="brand">
        <img src="${escapeHtml(logoUrl)}" alt="Revati Global" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-block';" />
        <span class="brand-fallback" style="display:none;">REVATI GLOBAL</span>
      </a>
      <div class="header-actions">
        <a href="/api/health" class="btn">JSON Health</a>
        <a href="${escapeHtml(adminUrl)}" target="_blank" rel="noreferrer" class="btn">Admin Portal</a>
        <a href="${escapeHtml(siteUrl)}" target="_blank" rel="noreferrer" class="btn btn-primary">Visit Website</a>
      </div>
    </div>
  </header>

  <main>
    <section class="hero-card">
      <div>
        <div class="eyebrow">Live Infrastructure Status</div>
        <h1>Revati Global Core API Service</h1>
        <p class="subtitle">Real-time health telemetry for database connectivity, media delivery, and API endpoints powering revatiglobal.com.</p>
      </div>
      <div class="status-pill">
        <span class="dot"></span>
        <span>${statusLabel} &bull; HTTP ${isOk ? '200' : '503'}</span>
      </div>
    </section>

    ${!isOk && payload.error ? `<div class="error-banner">Database Check Detail: ${escapeHtml(payload.error)}</div>` : ''}

    <section class="grid">
      <div class="stat-card">
        <div class="stat-label">PostgreSQL Database</div>
        <div class="stat-value ${isOk ? 'accent' : ''}">${dbLabel}</div>
        <div class="stat-meta">Supabase Pooler (Transaction Mode)</div>
      </div>

      <div class="stat-card">
        <div class="stat-label">Query Latency</div>
        <div class="stat-value">${escapeHtml(latencyDisplay)}</div>
        <div class="stat-meta">Live round-trip probe (SELECT 1)</div>
      </div>

      <div class="stat-card">
        <div class="stat-label">Runtime Environment</div>
        <div class="stat-value">${escapeHtml(config.nodeEnv)}</div>
        <div class="stat-meta">Region: ${escapeHtml(region)}</div>
      </div>

      <div class="stat-card">
        <div class="stat-label">Last Checked (UTC)</div>
        <div class="stat-value" style="font-size: 16px;">${escapeHtml(payload.time.replace('T', ' ').slice(0, 19))}Z</div>
        <div class="stat-meta"><a href="/" onclick="window.location.reload(); return false;" style="color: var(--violet); font-weight: 600; text-decoration: none;">Refresh Telemetry &rarr;</a></div>
      </div>
    </section>

    <section class="section-box">
      <div class="section-head">
        <h2>Core Service Endpoints</h2>
        <span>Public &amp; System Routes</span>
      </div>
      <ul class="endpoint-list">
        <li class="endpoint-row">
          <div class="endpoint-left">
            <span class="method">GET</span>
            <span class="path">/api/health</span>
          </div>
          <span class="desc">Machine-readable JSON database &amp; latency status</span>
        </li>
        <li class="endpoint-row">
          <div class="endpoint-left">
            <span class="method">GET</span>
            <span class="path">/api/categories &amp; /api/products</span>
          </div>
          <span class="desc">Product taxonomy &amp; industrial equipment catalog (requires API key)</span>
        </li>
        <li class="endpoint-row">
          <div class="endpoint-left">
            <span class="method">GET</span>
            <span class="path">/api/solutions &amp; /api/projects</span>
          </div>
          <span class="desc">Engineering services &amp; installation references (requires API key)</span>
        </li>
        <li class="endpoint-row">
          <div class="endpoint-left">
            <span class="method">GET</span>
            <span class="path">/sitemap.xml</span>
          </div>
          <span class="desc">Dynamic XML sitemap for search engines</span>
        </li>
      </ul>
    </section>
  </main>

  <footer>
    &copy; ${new Date().getUTCFullYear()} Revati Global Pvt. Ltd. &bull; Kolkata Headquarters &bull; API Service Telemetry
  </footer>
</body>
</html>`;
}

export async function healthCheck(req, res) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    let statusCode = 200;
    let payload;

    try {
        const start = Date.now();
        await query('SELECT 1 AS alive;');
        const latencyMs = Date.now() - start;

        payload = {
            status: 'ok',
            db: 'connected',
            latencyMs,
            time: new Date().toISOString()
        };
    } catch (err) {
        console.error('Database health check failed:', err.message);
        statusCode = 503;
        payload = {
            status: 'degraded',
            db: 'disconnected',
            error: err.message,
            time: new Date().toISOString()
        };
    }

    const wantsHtml =
        req.path === '/' &&
        req.query?.format !== 'json' &&
        req.accepts(['html', 'json']) === 'html';

    if (wantsHtml) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(statusCode).send(renderStatusHtml(payload));
    }

    return res.status(statusCode).json(payload);
}
