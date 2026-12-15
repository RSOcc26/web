import { useI18n } from '../shared/i18n/I18nProvider.jsx';

// Placeholder for an application whose module is not built yet
export const AppPage = ({ app }) => {
  const { t, locale } = useI18n();
  return (
    <>
      <h1>{app.name[locale]}</h1>
      <p className="muted">{t('apps.comingSoon')}</p>
    </>
  );
};
