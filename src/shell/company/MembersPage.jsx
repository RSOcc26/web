import { useCallback, useEffect, useState } from 'react';
import { useI18n } from '../../shared/i18n/I18nProvider.jsx';
import { useShell } from '../SignedInShell.jsx';
import { navigate } from '../router.jsx';

// Message per failed action and status; the problem's detail is English only
const ERRORS = { invite: { 404: 'members.invite.unknown', 409: 'members.invite.exists' }, change: { 409: 'members.lastAdmin' } };
const errorKey = (action, err) => ERRORS[action]?.[err.status] ?? (err.status === 403 ? 'members.forbidden' : 'members.error');

export const MembersPage = () => {
  const { t, formatDate } = useI18n();
  const { api, me, company, reloadCompanies } = useShell();
  const [members, setMembers] = useState({ status: 'loading', items: [] });
  const [invitations, setInvitations] = useState([]);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    try {
      // shortcut: first 100 members, no pager; add one when companies get that big
      const { items } = await api('/identity/v1/memberships?limit=100');
      setMembers({ status: 'ok', items });
      const admin = items.some((m) => m.userId === me.id && m.role === 'admin');
      setInvitations(admin ? await api('/identity/v1/invitations') : []);
    } catch (err) {
      if (err.status !== 401) setMembers((m) => ({ ...m, status: 'error' }));
    }
  }, [api, me.id]);

  useEffect(() => { load(); }, [load]);

  // Runs one change, then shows its outcome and the fresh lists
  const run = async (action, change, done) => {
    setBusy(true);
    setMessage(null);
    try {
      await change();
      if (done) setMessage({ kind: 'ok', key: done });
      await load();
      return true;
    } catch (err) {
      setMessage({ kind: 'error', key: errorKey(action, err) });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const invite = async (event) => {
    event.preventDefault();
    const body = { email: email.trim() };
    if (await run('invite', () => api('/identity/v1/invitations', { method: 'POST', body }), 'members.invite.sent')) setEmail('');
  };
  const setRole = (userId, role) =>
    run('change', () => api(`/identity/v1/memberships/${userId}`, { method: 'PATCH', body: { role } }));
  const remove = (m) => window.confirm(t('members.removeConfirm', { name: m.displayName }))
    && run('change', () => api(`/identity/v1/memberships/${m.userId}`, { method: 'DELETE' }));
  const revoke = (id) => run('change', () => api(`/identity/v1/invitations/${id}`, { method: 'DELETE' }));

  // After leaving, the company drops out of the list and the shell falls back to another one
  const leave = async () => {
    if (!window.confirm(t('members.leaveConfirm', { company: company.name }))) return;
    setBusy(true);
    try {
      await api(`/identity/v1/memberships/${me.id}`, { method: 'DELETE' });
      await reloadCompanies();
      navigate('/', { replace: true });
    } catch (err) {
      setMessage({ kind: 'error', key: errorKey('change', err) });
      setBusy(false);
    }
  };

  if (members.status === 'loading') return <p className="muted" role="status">{t('common.loading')}</p>;
  if (members.status === 'error') return <p className="alert" role="alert">{t('members.loadError')}</p>;
  const admin = members.items.some((m) => m.userId === me.id && m.role === 'admin');

  return (
    <>
      <h1>{t('members.title', { company: company.name })}</h1>
      {message && <p className={message.kind === 'ok' ? 'notice' : 'alert'} role={message.kind === 'ok' ? 'status' : 'alert'}>{t(message.key)}</p>}

      <section className="card card--flush" aria-busy={busy}>
        <table className="table">
          <thead>
            <tr>
              <th scope="col">{t('members.name')}</th>
              <th scope="col">{t('members.email')}</th>
              <th scope="col">{t('members.role')}</th>
              <th scope="col">{t('members.joined')}</th>
              <th scope="col"><span className="visually-hidden">{t('members.actions')}</span></th>
            </tr>
          </thead>
          <tbody>
            {members.items.map((m) => {
              const self = m.userId === me.id;
              return (
                <tr key={m.userId}>
                  <td>{m.displayName ?? '—'}{self && <span className="muted"> {t('members.you')}</span>}</td>
                  <td>{m.email ?? '—'}</td>
                  <td>
                    {admin ? (
                      <select className="input" aria-label={t('members.roleOf', { name: m.displayName })} value={m.role}
                        disabled={busy} onChange={(e) => setRole(m.userId, e.target.value)}>
                        <option value="admin">{t('members.role.admin')}</option>
                        <option value="member">{t('members.role.member')}</option>
                      </select>
                    ) : t(`members.role.${m.role}`)}
                  </td>
                  <td>{formatDate(m.joinedAt)}</td>
                  <td>
                    {self && <button type="button" className="button" disabled={busy} onClick={leave}>{t('members.leave')}</button>}
                    {!self && admin && <button type="button" className="button" disabled={busy} onClick={() => remove(m)}>{t('members.remove')}</button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {admin && (
        <>
          <section className="card" aria-labelledby="invite-title">
            <h2 id="invite-title">{t('members.invite.title')}</h2>
            <p className="muted">{t('members.invite.hint')}</p>
            <form className="toolbar" onSubmit={invite}>
              <label className="field field--grow">
                <span className="field__label">{t('members.invite.email')}</span>
                <input className="input" type="email" maxLength={254} required value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <button type="submit" className="button button--primary" disabled={busy || !email.trim()}>{t('members.invite.submit')}</button>
            </form>
          </section>

          <section className="card card--flush" aria-labelledby="pending-title">
            <h2 id="pending-title" className="card__title">{t('members.pending.title')}</h2>
            <table className="table">
              <tbody>
                {invitations.map((i) => (
                  <tr key={i.id}>
                    <td>{i.displayName ?? '—'}</td>
                    <td>{i.email ?? '—'}</td>
                    <td>{t('members.pending.invited', { date: formatDate(i.createdAt) })}</td>
                    <td><button type="button" className="button" disabled={busy} onClick={() => revoke(i.id)}>{t('members.pending.revoke')}</button></td>
                  </tr>
                ))}
                {invitations.length === 0 && <tr><td className="muted">{t('members.pending.empty')}</td></tr>}
              </tbody>
            </table>
          </section>
        </>
      )}
    </>
  );
};
