import type { Entry } from './Background';
import { uploadPhoto } from '../photo';
import { access, client } from '../session';

export async function saveBackground(prior:Entry|null,draft:Entry,file?:File){
  if(!client||await access()!=='owner')throw Error('Unavailable');
  const api=client;
  const upload=file?await uploadPhoto(file,'background/'+draft.id.toLowerCase().replace(/[^a-z0-9_-]/g,'-')):undefined;
  let rejected=false;
  try{
    const result=await api.rpc('write_background',{prior,draft:upload?
      {...draft,image:{src:upload.url,alt:draft.place}}:draft});
    if(result.error){
      rejected=result.status>=400&&result.status<500&&/^(22|23|40|42|P0)/.test(result.error.code);
      throw result.error;
    }
    if(result.data!==draft.id)throw Error('Unconfirmed');
  }catch(error){
    if(rejected&&upload)await Promise.allSettled([upload.discard()]);
    throw error;
  }
}

export async function deleteBackground(prior:Entry){
  if(!client||await access()!=='owner')throw Error('Unavailable');
  const result=await client.rpc('write_background',{prior,draft:null});
  if(result.error)throw result.error;
  if(result.data!==prior.id)throw Error('Unconfirmed');
}
