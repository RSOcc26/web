import { useI18n } from '../shared/i18n/I18nProvider.jsx';
import { useShell } from './SignedInShell.jsx';
import { navigate } from './router.jsx';

const NEW = 'new';

export const CompanySwitch = () => {
  const { t } = useI18n();
  const { companies, company, selectCompany } = useShell();
  if (!company) return null;
  return (
    <select
      className="input"
      aria-label={t('company.switch')}
      value={company.id}
      onChange={(e) => (e.target.value === NEW ? navigate('/companies/new') : selectCompany(e.target.value))}
    >
      {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      <option value={NEW}>{t('company.new')}</option>
    </select>
  );
};
