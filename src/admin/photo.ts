import { client } from './session';

const formats: Record<string,string> = {
  'image/jpeg':'jpg', 'image/png':'png', 'image/webp':'webp', 'image/avif':'avif',
};

export async function validPhoto(file: File) {
  if (!Object.prototype.hasOwnProperty.call(formats,file.type) || !file.size || file.size>5242880) return false;
  const header = new Uint8Array(await file.slice(0,32).arrayBuffer());
  const bytes = String.fromCharCode(...header);
  const matches = {
    'image/jpeg':header[0]===255 && header[1]===216 && header[2]===255,
    'image/png':header[0]===137 && bytes.slice(1,4)==='PNG',
    'image/webp':bytes.startsWith('RIFF') && bytes.slice(8,12)==='WEBP',
    'image/avif':bytes.slice(4,8)==='ftyp' && /avif|avis/.test(bytes.slice(8)),
  };
  if (!matches[file.type as keyof typeof matches]) return false;
  try {
    const bitmap = await createImageBitmap(file);
    bitmap.close();
    return true;
  } catch { return false; }
}

export async function uploadPhoto(file: File, folder = 'profile') {
  if (!client) throw Error('Unavailable');
  const bucket = client.storage.from('portfolio-images');
  const path = folder+'/'+crypto.randomUUID()+'.'+formats[file.type];
  const {error} = await bucket.upload(path,file,{contentType:file.type,upsert:false});
  if (error) throw error;
  return {path,url:bucket.getPublicUrl(path).data.publicUrl, discard:()=>bucket.remove([path])};
}
