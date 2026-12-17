import { Link } from 'react-router-dom';
import { useLanguage } from '@/providers/LanguageContext';
import { ContactIcon } from '@/components/HeroSocials';
import { profile } from '@/content/profile';
import { placementItems, contactHref } from '@/content/contact';
import { Brand } from '@/components/Brand';

export function Footer() {
  const { t, L } = useLanguage();
  const entries=placementItems('footer');
  const year = new Date().getFullYear();
  const copyright = t('footer.copyright').split('{year}').join(String(year)).split('{name}').join(profile.name);
  const rights = t('footer.rights');
  const built = t('footer.built');

  return (
    <footer className="relative border-t border-line">
      <div className="public-container py-12">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row md:items-start">
          <div className="text-center md:text-start">
            <Link to="/" className="inline-flex">
              <Brand />
            </Link>
            <p className="mt-2 max-w-xs text-sm text-ink-dim">{L(profile.tagline)}</p>
          </div>

          {!!entries.length&&<div className="flex flex-wrap items-center gap-3">
            {entries.map(item=>{
              const href=contactHref(item.kind,item.value);
              const name=item.label&&L(item.label)||item.name||item.value;
              return href?<a key={item.kind+':'+item.id} href={href} target={href.startsWith('https:')?'_blank':undefined}
                rel={href.startsWith('https:')?'noopener noreferrer':undefined} aria-label={name} title={name}
                className="rounded-full border border-line p-2.5 text-ink-soft hover:border-accent/50 hover:text-accent">
                <ContactIcon item={item} className="h-4 w-4"/>
              </a>:<span key={item.kind+':'+item.id} className="flex items-center gap-2 text-sm"><ContactIcon item={item} className="h-4 w-4"/ >{item.localized_value?L(item.localized_value):item.value}</span>;
            })}
          </div>}

        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink-dim sm:flex-row">
          <p>{[copyright, rights].filter(Boolean).join(' ')}</p>
          {built && <p>{built}</p>}
        </div>
      </div>
    </footer>
  );
}
