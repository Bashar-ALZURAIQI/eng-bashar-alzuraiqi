import { uploadPhoto } from './photo';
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

export async function saveProfile(original: Editable, draft: Editable, photo?: File) {
  if (!client) throw Error('Unavailable');
  const changes: Partial<Editable> = {};
  for (const key of Object.keys(draft) as (keyof Editable)[]) {
    if (JSON.stringify(draft[key]) !== JSON.stringify(original[key])) {
      Object.assign(changes,{[key]:draft[key]});
    }
  }
  const upload = photo ? await uploadPhoto(photo) : undefined;
  if (upload) changes.portraitUrl=upload.url;
  const {data,error,status} = await client.from('profile').update(changes)
    .eq('id','owner').eq('portraitUrl',original.portraitUrl).select(columns).single<Editable>();
  if (error) {
    // Never delete after ambiguous transport failures or a possibly committed write.
    if (upload && status>=400 && status<500) {
      const current = await readProfile();
      if (current.portraitUrl!==upload.url) await upload.discard();
    }
    throw error;
  }
  return data;
}
