export function linkIssue(value:string, repository=false) {
  if (!value) return;
  if (!/^https:\/\/[^/]/i.test(value) || /[\s\\]/.test(value)) return 'https';
  try {
    const url = new URL(value);
    if (url.username || url.password || /^https:\/\/[^/]*@/i.test(value)) return 'credentials';
    const rest=decodeURIComponent(value.slice(8));
    if (/https?:\/\//i.test(rest)) return 'nested';
    const host=url.hostname.replace(/\.$/,'');
    if (!host.includes('.') || /(^|\.)(localhost|local|internal)$/i.test(host)
      || /^(0|127|10|169\.254|172\.(1[6-9]|2\d|3[01])|192\.168|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7]))\./.test(host)) return 'local';
    if (host.split('.').some(part=>!/^([a-z0-9]|[a-z0-9][a-z0-9-]*[a-z0-9])$/i.test(part))) return 'https';
    if (repository && (!/^https:\/\/(www\.)?github\.com\/[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?\/[a-z0-9_.-]{1,100}\/?$/i.test(value)
      || url.pathname.split('/').filter(Boolean).length!==2 || url.pathname.split('/')[1].includes('--'))) return 'github';
    if (/^(www\.)?github\.com$/.test(host) && url.pathname==='/') return 'github';
  } catch { return 'https'; }
}

export function projectLink(value?:string, repository=false) {
  if (value && !linkIssue(value,repository)) return value;
}
