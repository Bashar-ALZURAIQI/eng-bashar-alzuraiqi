import { coverProps } from '../data/projectImages';
import { useRef } from 'react';
import { Maximize2, X } from 'lucide-react';
import { useLanguage } from '@/providers/LanguageContext';

export function ProjectImage({ src, alt }: { src: string; alt: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { t } = useLanguage();
  return (
    <>
      <button type="button" className="group relative block h-full w-full cursor-zoom-in overflow-hidden rounded-2xl"
        aria-label={t('projects.zoom') + ' — ' + alt} onClick={() => dialog.current?.showModal()}>
        <img src={src} {...coverProps(src, true)} alt={alt} className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.035]" />
        <Maximize2 aria-hidden="true" className="absolute bottom-3 end-3 h-8 w-8 rounded-full bg-black/65 p-2 text-white" />
      </button>
      <dialog ref={dialog} aria-label={alt} className="m-auto max-w-[95vw] rounded-xl bg-surface-900 backdrop:bg-black/85"
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <img src={src} alt={alt} loading="lazy" className="max-h-[88vh] object-contain" />
        <button type="button" className="absolute end-3 top-3 rounded-full bg-black/80 p-2 text-white"
          aria-label={t('projects.close')} onClick={() => dialog.current?.close()}>
          <X aria-hidden="true" />
        </button>
      </dialog>
    </>
  );
}
