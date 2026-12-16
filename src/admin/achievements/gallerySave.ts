import type { Localized } from '../../content/i18n';
import { uploadPhoto } from '../photo';
import { client } from '../session';
import type { Album, Frame } from './galleryData';

const optional=(value:Localized|null)=>value&&Object.values(value).some(text=>text.trim())?value:null;

export async function saveAlbum(prior:Album|null,row:Album,photos:Frame[],progress:(index:number)=>void){
  if(!client||!photos.length)throw Error();
  const api=client;
  const uploads:Awaited<ReturnType<typeof uploadPhoto>>[]=[];
  const items:Frame[]=[];
  const folder='gallery/'+row.id.toLowerCase().replace(/[^a-z0-9_-]/g,'-');
  let sent=false;
  try{
    for(const [position,photo] of photos.entries()){
      let src=photo.src;
      if(photo.file){
        progress(position+1);
        const upload=await uploadPhoto(photo.file,folder);
        uploads.push(upload);
        src=upload.url;
      }
      items.push({src,position,visible:photo.visible,caption:optional(photo.caption),alt:optional(photo.alt)});
    }
    progress(0);
    const roles=row.roles?.map(optional);
    const draft={...row,image:items[0].src,achievement_images:items,
      event:optional(row.event),issuer:optional(row.issuer),location:optional(row.location),
      issueDate:optional(row.issueDate),people:row.people?.length?row.people:null,
      roles:roles?.some(Boolean)?roles:null};
    sent=true;
    const {data,error,status}=await api.rpc('write_gallery',{prior,draft});
    if(error){
      if(status>=400&&status<500&&/^(22|23|40|42|P0)/.test(error.code))sent=false;
      throw error;
    }
    if(data!==row.id)throw Error();
  }catch(error){
    // Only new random paths from this attempt can be discarded before a write or after rollback.
    if(!sent)await Promise.allSettled(uploads.map(upload=>upload.discard()));
    throw error;
  }
}

export async function deleteAlbum(prior:Album){
  if(!client||!prior.gallery)throw Error();
  const result=await client.rpc('write_gallery',{prior,draft:null});
  if(result.error)throw result.error;
  if(result.data!==prior.id)throw Error();
  const check=await client.from('achievements').select('id').eq('id',prior.id);
  if(check.error||check.data.length||(await client.rpc('owner_session')).data!=='owner')throw Error();
}
