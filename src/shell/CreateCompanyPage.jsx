import { useState } from 'react';
import { useI18n } from '../shared/i18n/I18nProvider.jsx';
import { useShell } from './SignedInShell.jsx';
import { navigate } from './router.jsx';
import { MyInvitations } from './MyInvitations.jsx';

// Onboarding (first: the user has no company yet) and "New company" from the switcher
export const CreateCompanyPage = ({ first = false }) => {
  const { t } = useI18n();
  const { api, reloadCompanies, selectCompany } = useShell();
  const [name, setName] = useState('');
  const [state, setState] = useState({ status: 'idle', error: null });

  const onSubmit = async (event) => {
    event.preventDefault();
    setState({ status: 'saving', error: null });
    try {
      const company = await api('/identity/v1/companies', { method: 'POST', body: { name: name.trim() } });
      selectCompany(company.id);
      await reloadCompanies();
      navigate('/', { replace: true });
    } catch (err) {
      setState({ status: 'idle', error: err.status === 400 ? 'company.create.invalid' : 'company.create.error' });
    }
  };

  return (
    <>
      {first && <MyInvitations />}
      <section className="card" aria-labelledby="create-company-title">
        <h1 id="create-company-title">{t(first ? 'company.create.firstTitle' : 'company.create.title')}</h1>
        {first && <p className="muted">{t('company.create.firstText')}</p>}
        <form className="form" onSubmit={onSubmit}>
          <label className="field">
            <span className="field__label">{t('company.create.name')}</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={200} required autoFocus />
          </label>
          {state.error && <p className="alert" role="alert">{t(state.error)}</p>}
          <div className="form__actions">
            <button type="submit" className="button button--primary" disabled={state.status === 'saving' || !name.trim()}>
              {t(state.status === 'saving' ? 'company.create.creating' : 'company.create.submit')}
            </button>
          </div>
        </form>
      </section>
    </>
  );
};
