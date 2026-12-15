import { useI18n } from '../shared/i18n/I18nProvider.jsx';
import { useShell } from './SignedInShell.jsx';
import { MyInvitations } from './MyInvitations.jsx';
import { Link } from './router.jsx';
import { APPS } from '../apps/index.js';
import { Icon } from '../shared/components/Icon.jsx';

// Signed-in start page: the company's applications and the user's profile
export const HomePage = () => {
  const { t, locale } = useI18n();
  const { me, company } = useShell();
  return (
    <>
      <h1>{t('home.welcome', { name: me.displayName })}</h1>
      <MyInvitations />
      <section aria-labelledby="apps-title">
        <h2 id="apps-title">{t('home.apps')}</h2>
        <ul className="tiles">
          {APPS.map((app) => (
            <li key={app.id}>
              <Link to={app.entryRoute} className="card tile">
                <span className="tile__icon"><Icon name={app.icon} /></span>
                <span className="tile__name">{app.name[locale]}</span>
                <span className="muted">{t(`apps.${app.id}.description`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="card" aria-labelledby="profile-title">
        <h2 id="profile-title">{t('home.profile')}</h2>
        <dl className="fields">
          <dt>{t('home.company')}</dt>
          <dd>{company.name}</dd>
          <dt>{t('home.email')}</dt>
          <dd>{me.email}</dd>
          <dt>{t('home.locale')}</dt>
          <dd>{t(`locale.label.${me.locale}`)}</dd>
        </dl>
      </section>
    </>
  );
};
