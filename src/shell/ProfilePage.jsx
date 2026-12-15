import { useI18n } from '../shared/i18n/I18nProvider.jsx';
import { useShell } from './SignedInShell.jsx';

// The signed-in user's profile, opened from the avatar in the top bar
export const ProfilePage = () => {
  const { t } = useI18n();
  const { me, company } = useShell();
  return (
    <>
      <h1>{t('profile.title')}</h1>
      <section className="card">
        <dl className="fields">
          <dt>{t('profile.name')}</dt>
          <dd>{me.displayName}</dd>
          <dt>{t('profile.email')}</dt>
          <dd>{me.email}</dd>
          <dt>{t('profile.company')}</dt>
          <dd>{company.name}</dd>
          <dt>{t('profile.locale')}</dt>
          <dd>{t(`locale.label.${me.locale}`)}</dd>
        </dl>
      </section>
    </>
  );
};
