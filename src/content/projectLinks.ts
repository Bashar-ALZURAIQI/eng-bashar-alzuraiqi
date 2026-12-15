export function projectLink(value?: string, repository = false) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return;
    const parts = url.pathname.split('/').filter(Boolean);
    if (repository && parts.length < 2) return;
    if (/^(www\.)?github\.com$/.test(url.hostname) && !parts.length) return;
    return url.href;
  } catch {
    return;
  }
}
