export function getWebhookConfig() {
  const isLive = localStorage.getItem('prysm_live_mode') === 'true';
  const savedWebhooks = localStorage.getItem('prysm_webhooks');
  const webhooks = savedWebhooks ? JSON.parse(savedWebhooks) : null;
  return { isLive, webhooks };
}

export async function dispatchWebhook(key, payload) {
  const { isLive, webhooks } = getWebhookConfig();
  if (!isLive || !webhooks?.[key]) return { ok: false, skipped: true };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(webhooks[key], {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return { ok: res.ok, status: res.status, skipped: false };
  } catch (err) {
    return { ok: false, error: err.message, skipped: false };
  }
}

export function fireWebhook(key, payload) {
  dispatchWebhook(key, payload).catch(() => {});
}
