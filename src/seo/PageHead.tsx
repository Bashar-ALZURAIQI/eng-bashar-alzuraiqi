import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../providers/LanguageContext';
import { profile } from '../content/profile';
import { getProject } from '../content/projects';
import { contactItems } from '../content/contact';
import { metadata, origin } from './metadata';
import { shares } from 'virtual:project-images';
import { unavailable } from '../data/content';
import { projectStatus } from '../content/startup';

export function PageHead() {
  const {lang} = useLanguage();
  const {pathname} = useLocation();
  useLayoutEffect(()=>{
    const path = pathname.replace(/\/+$/,'') || '/';
    const project = path.startsWith('/projects/') ? getProject(path.slice(10)) : undefined;
    const approved = document.documentElement.dataset.indexOrigin;
    const site = approved && approved===location.origin && approved===origin(import.meta.env.VITE_SITE_URL) ? approved : '';
    const template = document.createElement('template');
    template.innerHTML = metadata(site,path,lang,project,contactItems(),profile,{shares});
    if (path.startsWith('/projects/') && unavailable('projects')) {
      const title = template.content.querySelector('title');
      if (title) title.textContent = projectStatus[lang].unavailable;
    }
    document.head.querySelectorAll('[data-seo]').forEach(tag=>tag.remove());
    document.head.append(template.content);
  },[lang,pathname]);

  return null;
}
