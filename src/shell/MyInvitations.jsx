import { useCallback, useEffect, useState } from 'react';
import { useI18n } from '../shared/i18n/I18nProvider.jsx';
import { useShell } from './SignedInShell.jsx';
import { navigate } from './router.jsx';

// Invitations to the signed-in user; accepting switches to that company.
// These calls name no company (tenant: false): the user is not a member yet.
export const MyInvitations = () => {
  const { t } = useI18n();
  const { api, selectCompany, reloadCompanies } = useShell();
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  // An optional panel: if it cannot load, the page works without it
  const load = useCallback(() => api('/identity/v1/me/invitations', { tenant: false }).then(setItems, () => {}), [api]);
  useEffect(() => { load(); }, [load]);

  const answer = async (id, accept) => {
    setBusy(true);
    setError(false);
    try {
      if (accept) {
        const company = await api(`/identity/v1/me/invitations/${id}/accept`, { method: 'POST', tenant: false });
        selectCompany(company.id);
        await reloadCompanies();
        navigate('/', { replace: true });
      } else {
        await api(`/identity/v1/me/invitations/${id}`, { method: 'DELETE', tenant: false });
      }
    } catch {
      setError(true);
    }
    await load();
    setBusy(false);
  };

  if (!items.length) return null;
  return (
    <section className="card" aria-labelledby="my-invitations-title" aria-busy={busy}>
      <h2 id="my-invitations-title">{t('invitations.title')}</h2>
      {error && <p className="alert" role="alert">{t('invitations.error')}</p>}
      <ul className="invitations">
        {items.map((i) => (
          <li key={i.id} className="invitations__item">
            <span>{i.invitedBy
              ? t('invitations.text', { inviter: i.invitedBy, company: i.companyName })
              : t('invitations.textNoInviter', { company: i.companyName })}</span>
            <span className="invitations__actions">
              <button type="button" className="button button--primary" disabled={busy} onClick={() => answer(i.id, true)}>{t('invitations.accept')}</button>
              <button type="button" className="button" disabled={busy} onClick={() => answer(i.id, false)}>{t('invitations.decline')}</button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};
