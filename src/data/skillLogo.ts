import type { SupabaseClient } from '@supabase/supabase-js';

const skillLogoPath = /^skills\/[a-z0-9_-]+\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp|avif)$/;

export function resolveSkillLogo(client: SupabaseClient, logo?: string | null) {
  if (!logo) return undefined;
  if (skillLogoPath.test(logo)) {
    return client.storage.from('portfolio-images').getPublicUrl(logo).data.publicUrl;
  }
  return /^https:\/\/[^/@\s]+([/?#]|$)/.test(logo) &&
    !/portfolio-private|\/object\/(sign|authenticated)\//i.test(logo) ? logo : undefined;
}