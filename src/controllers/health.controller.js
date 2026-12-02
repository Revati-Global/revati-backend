import { query } from '../config/db.js';
import { supabase, BUCKET_NAME } from '../config/supabase.js';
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
    const dbConnected = payload.db === 'connected';
    const storageConnected = payload.storage === 'connected';
    const logoUrl = getPublicStorageUrl('branding/logo-full.png', 'branding');
    const statusLabel = isOk ? 'Operational' : 'Degraded';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#645394" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <title>Revati Global — Service Status</title>
  <link rel="icon" type="image/png" href="/favicon.png" />
  <link rel="shortcut icon" href="/favicon.ico" />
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
      max-width: 920px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand {
      display: flex;
      align-items: center;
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
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 9px 16px;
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
    main {
      max-width: 920px;
      width: 100%;
      margin: 0 auto;
      padding: 44px 24px 60px;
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
      margin-bottom: 24px;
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
      font-size: clamp(22px, 3vw, 30px);
      color: var(--charcoal);
      line-height: 1.2;
    }
    .subtitle {
      font-size: 14px;
      color: #524E5B;
      margin-top: 6px;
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
    }
    .stat-card {
      background: var(--white);
      border: 1px solid var(--cool-grey);
      border-radius: 14px;
      padding: 22px 24px;
    }
    .stat-label {
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #6B6675;
      margin-bottom: 10px;
    }
    .stat-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 20px;
      font-weight: 600;
    }
    .stat-badge.ok { color: var(--ok-text); }
    .stat-badge.err { color: var(--err-text); }
    .stat-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
    }
    .stat-dot.ok { background: #10B981; }
    .stat-dot.err { background: #EF4444; }
    .stat-value {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 18px;
      font-weight: 600;
      color: var(--charcoal);
    }
    footer {
      border-top: 1px solid var(--cool-grey);
      background: var(--lavender);
      padding: 18px 24px;
      text-align: center;
      font-size: 12px;
      color: #524E5B;
    }
    @media (max-width: 640px) {
      .topbar { padding: 8px 16px; font-size: 11px; }
      header { padding: 14px 16px; }
      .brand img { height: 34px; }
      .btn { padding: 8px 12px; font-size: 12px; }
      main { padding: 24px 16px 40px; }
      .hero-card { padding: 20px; border-radius: 14px; }
      .stat-card { padding: 18px; }
    }
  </style>
</head>
<body>
  <div class="topbar">
    <span>REVATI GLOBAL</span>
    <span>Modern Engineering. Reliable Solutions.</span>
  </div>

  <header>
    <div class="header-inner">
      <a href="/" class="brand">
        <img src="${escapeHtml(logoUrl)}" alt="Revati Global" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-block';" />
        <span class="brand-fallback" style="display:none;">REVATI GLOBAL</span>
      </a>
      <button type="button" onclick="window.location.reload()" class="btn">Refresh Status</button>
    </div>
  </header>

  <main>
    <section class="hero-card">
      <div>
        <div class="eyebrow">System Health</div>
        <h1>Revati Global Services</h1>
        <p class="subtitle">Live operational connectivity status.</p>
      </div>
      <div class="status-pill">
        <span class="dot"></span>
        <span>${statusLabel}</span>
      </div>
    </section>

    <section class="grid">
      <div class="stat-card">
        <div class="stat-label">API Service</div>
        <div class="stat-badge ${isOk ? 'ok' : 'err'}">
          <span class="stat-dot ${isOk ? 'ok' : 'err'}"></span>
          <span>${isOk ? 'Connected' : 'Unavailable'}</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-label">Database</div>
        <div class="stat-badge ${dbConnected ? 'ok' : 'err'}">
          <span class="stat-dot ${dbConnected ? 'ok' : 'err'}"></span>
          <span>${dbConnected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-label">Media Storage</div>
        <div class="stat-badge ${storageConnected ? 'ok' : 'err'}">
          <span class="stat-dot ${storageConnected ? 'ok' : 'err'}"></span>
          <span>${storageConnected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-label">Last Checked (UTC)</div>
        <div class="stat-value">${escapeHtml(payload.time.replace('T', ' ').slice(0, 19))}Z</div>
      </div>
    </section>
  </main>

  <footer>
    &copy; ${new Date().getUTCFullYear()} Revati Global Pvt. Ltd.
  </footer>
</body>
</html>`;
}

export async function healthCheck(req, res) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    const start = Date.now();
    const [dbRes, storageRes] = await Promise.allSettled([
        query('SELECT 1 AS alive;'),
        supabase
            ? supabase.storage.getBucket(BUCKET_NAME)
            : Promise.resolve({ data: null, error: new Error('Storage unavailable') })
    ]);

    const dbOk = dbRes.status === 'fulfilled';
    const storageOk =
        storageRes.status === 'fulfilled' &&
        !storageRes.value?.error &&
        Boolean(storageRes.value?.data);

    if (!dbOk) {
        console.error('Database health check failed:', dbRes.reason?.message || 'Unknown DB error');
    }

    const latencyMs = Date.now() - start;
    const allOk = dbOk && storageOk;
    const statusCode = allOk ? 200 : 503;

    const payload = {
        status: allOk ? 'ok' : 'degraded',
        db: dbOk ? 'connected' : 'disconnected',
        storage: storageOk ? 'connected' : 'disconnected',
        latencyMs,
        time: new Date().toISOString()
    };

    const accept = String(req.headers.accept || '').toLowerCase();
    const wantsHtml =
        req.query?.format !== 'json' &&
        accept.includes('text/html');

    if (wantsHtml) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(statusCode).send(renderStatusHtml(payload));
    }

    return res.status(statusCode).json(payload);
}
