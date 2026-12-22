declare module 'virtual:portrait' {
  const url:string;
  export default url;
}
declare module 'virtual:project-images' {
  export const shares:Record<string,string>;
  const images:Record<string,string>;
  export default images;
}
