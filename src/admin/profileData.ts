import type { Profile } from '../content/profile';
import type { Localized } from '../content/i18n';
import { client } from './session';

export const translated = ['role','tagline','about','aboutExtended'] as const;
export type Editable = Pick<Profile,'name'|'shortName'|'portraitUrl'|typeof translated[number]>
  & { interests: Localized[] | null };
const columns = 'name,shortName,portraitUrl,role,tagline,about,aboutExtended,interests';

export async function readProfile() {
  if (!client) throw Error('Unavailable');
  const { data,error } = await client.from('profile').select(columns).eq('id','owner').single<Editable>();
  if (error) throw error;
  return data;
}
