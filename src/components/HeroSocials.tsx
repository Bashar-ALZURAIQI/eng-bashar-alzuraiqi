import { useEffect, useState } from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import { XMark } from './XMark';
import { contactUrl } from '@/content/profile';
import { useLanguage } from '@/providers/LanguageContext';

const channels = ['GitHub', 'LinkedIn', 'Email', 'X'] as const;
type Channel = typeof channels[number];

const marks = {
  GitHub: 'M12 .3a12 12 0 0 0-3.8 23.4c.6.1.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.94 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.4 11.4 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.24 3.22c0 4.61-2.81 5.63-5.48 5.93.43.37.81 1.1.81 2.22v3.3c0 .32.22.69.83.57A12 12 0 0 0 12 .3Z',
  LinkedIn: 'M22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.73V1.73C24 .77 23.21 0 22.23 0ZM7.12 20.45H3.56V9h3.56ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 1 1 0 4.12ZM20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.61 0 4.27 2.38 4.27 5.47Z',
};

export function HeroSocials({ labeled = false }: { labeled?: boolean }) {
  const order: readonly Channel[] = labeled ? ['GitHub', 'LinkedIn', 'X', 'Email'] : channels;
  const { t } = useLanguage();
  const [active, setActive] = useState<Channel>();

  useEffect(() => {
    const hide = () => setActive(undefined);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hide();
    };
    window.addEventListener('blur', hide);
    document.addEventListener('visibilitychange', hide);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('blur', hide);
      document.removeEventListener('visibilitychange', hide);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div className="hero-socials" role="group" aria-label={t('hero.social')}>
      {order.map(channel => {
        const href = contactUrl(channel);
        const name = channel === 'Email' ? t('contact.email') : channel;
        const label = t(href ? 'hero.open' : 'hero.unavailable').replace('{name}', name);
        const icon = channel === 'Email' ? <Mail aria-hidden="true" /> : channel === 'X' ? <XMark /> : (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" d={marks[channel]} />
          </svg>
        );
        const content = labeled ? (
          <>{icon}<span>{name}</span>{href && <ArrowUpRight aria-hidden="true" />}</>
        ) : icon;
        return (
          <span key={channel} className="hero-channel"
            onPointerEnter={event => {
              if (event.pointerType === 'mouse' && !event.buttons && document.hasFocus()) setActive(channel);
            }}
            onPointerLeave={() => setActive(undefined)}
            onPointerDown={() => setActive(undefined)}
            onClick={() => setActive(undefined)}
            onFocus={event => {
              if (event.target.matches(':focus-visible') && document.hasFocus()) setActive(channel);
            }}
            onBlur={() => setActive(undefined)}
          >
            {href ? (
              <a href={href} aria-label={label} target={channel === 'Email' ? undefined : '_blank'}
                rel={channel === 'Email' ? undefined : 'noopener noreferrer'}>{content}</a>
            ) : (
              <button type="button" aria-disabled="true" aria-label={label}>{content}</button>
            )}
            {active === channel && <span aria-hidden="true" className="hero-tip">{label}</span>}
          </span>
        );
      })}
    </div>
  );
}
