import { query } from '../config/db.js';
import { removeStorageFiles, cleanStoragePath } from '../helpers/storage.js';

export async function listSettings(req, res, next) {
    try {
        const { rows } = await query(`SELECT * FROM public.settings ORDER BY "group" ASC, "key" ASC`);
        
        // Return both array and key-value map for convenience
        const settingsMap = {};
        for (const row of rows) {
            settingsMap[row.key] = row.value;
        }

        return res.json({
            result: 'success',
            settings: rows,
            settingsMap
        });
    } catch (err) {
        next(err);
    }
}

export async function updateSettings(req, res, next) {
    try {
        const rawBody = req.body || {};
        const settings = (rawBody.settings && typeof rawBody.settings === 'object' && !Array.isArray(rawBody.settings))
            ? { ...rawBody.settings }
            : (typeof rawBody === 'object' && !Array.isArray(rawBody) && Object.keys(rawBody).length > 0 ? { ...rawBody } : null);

        if (!settings || Object.keys(settings).length === 0) {
            return res.status(400).json({
                result: 'error',
                message: 'Settings object is required { [key: string]: value }'
            });
        }

        // Flatten any nested social_links object cleanly if sent by legacy clients
        if (settings.social_links && typeof settings.social_links === 'object') {
            for (const [sKey, sVal] of Object.entries(settings.social_links)) {
                settings[`social_${sKey}`] = sVal ?? '';
            }
            delete settings.social_links;
        }

        // Keep paired contact keys synchronized
        if (settings.phone && !settings.contact_phone) settings.contact_phone = settings.phone;
        if (settings.email && !settings.contact_email) settings.contact_email = settings.email;
        if (settings.address && !settings.company_address) settings.company_address = settings.address;

        // Check if logo is being updated
        if (settings.logo) {
            const { rows: oldLogo } = await query(`SELECT value FROM public.settings WHERE key = 'logo' LIMIT 1`);
            const prevLogo = oldLogo[0]?.value;
            const newLogo = cleanStoragePath(settings.logo);
            if (prevLogo && newLogo && prevLogo !== newLogo) {
                removeStorageFiles(prevLogo).catch(() => {});
            }
            settings.logo = newLogo;
        }

        for (const [key, val] of Object.entries(settings)) {
            if (val !== null && typeof val === 'object') continue;
            const valueStr = val !== null && val !== undefined ? String(val) : '';
            await query(
                `INSERT INTO public.settings ("key", "value", "updated_at")
                 VALUES ($1, $2, NOW())
                 ON CONFLICT ("key") DO UPDATE
                   SET "value" = EXCLUDED."value",
                       "updated_at" = NOW();`,
                [key, valueStr]
            );
        }

        const { rows: updated } = await query(`SELECT * FROM public.settings ORDER BY "group" ASC, "key" ASC`);
        const settingsMap = {};
        for (const row of updated) {
            settingsMap[row.key] = row.value;
        }

        return res.json({
            result: 'success',
            message: 'Settings updated successfully',
            settings: updated,
            settingsMap
        });
    } catch (err) {
        next(err);
    }
}
