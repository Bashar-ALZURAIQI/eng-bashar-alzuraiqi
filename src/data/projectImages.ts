import images from 'virtual:project-images';

const prefix='/storage/v1/object/public/portfolio-images/projects/';
export function coverProps(url:string,large=false) {
  const srcSet=images[url.split(prefix)[1]];
  return srcSet ? {srcSet,sizes:large?'(min-width: 1328px) 650px, (min-width: 768px) 50vw, 100vw'
    :'(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw'} : {};
}

export function discoverCover(url:string) {
  const link=document.createElement('link');
  const {srcSet,sizes}=coverProps(url,true);
  link.rel='preload';
  link.as='image';
  link.href=url;
  link.fetchPriority='high';
  if(srcSet && sizes){
    link.imageSrcset=srcSet;
    link.imageSizes=sizes;
  }
  document.head.append(link);
}
