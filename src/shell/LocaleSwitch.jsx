import { useI18n } from '../shared/i18n/I18nProvider.jsx';
import { Icon } from '../shared/components/Icon.jsx';

export const LocaleSwitch = () => {
  const { locale, setLocale, t } = useI18n();
  const other = locale === 'sl' ? 'en' : 'sl';
  return (
    // Short code, so the button keeps its width in both languages
    <button type="button" className="button button--ghost locale-switch" lang={other} aria-label={t('locale.switchTo')} title={t('locale.switchTo')} onClick={() => setLocale(other)}>
      <Icon name="languages" size={18} />
      {other.toUpperCase()}
    </button>
  );
};
