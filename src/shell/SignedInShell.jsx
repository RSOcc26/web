import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { config } from '../shared/config.js';
import { createApiClient } from '../shared/api/client.js';
import { useI18n } from '../shared/i18n/I18nProvider.jsx';
import { useAuth } from './auth/AuthProvider.jsx';
import { LocaleSwitch } from './LocaleSwitch.jsx';
import { Link, matchPath, useLocation } from './router.jsx';
import { HomePage } from './HomePage.jsx';
import { CompanySwitch } from './CompanySwitch.jsx';
import { CreateCompanyPage } from './CreateCompanyPage.jsx';
import { MembersPage } from './company/MembersPage.jsx';
import { UsersPage } from './admin/UsersPage.jsx';
import { UserPage } from './admin/UserPage.jsx';
import { AppPage } from './AppPage.jsx';
import { ProfilePage } from './ProfilePage.jsx';
import { Icon } from '../shared/components/Icon.jsx';
import { appAt } from '../apps/index.js';

const ShellContext = createContext(null);
export const useShell = () => useContext(ShellContext);

const isAdmin = (me) => me?.platformRoles?.includes('platform-admin');

// The selected company is a per-browser convenience; storage may be unavailable
const COMPANY_KEY = 'cc.company';
const storedCompany = () => {
  try {
    return localStorage.getItem(COMPANY_KEY);
  } catch {
    return null;
  }
};
const storeCompany = (id) => {
  try {
    if (id) localStorage.setItem(COMPANY_KEY, id);
    else localStorage.removeItem(COMPANY_KEY);
  } catch {
    // Not remembered; the choice still applies for this page load
  }
};

// Shown when the backend no longer accepts the session (expired, revoked or a
// deleted account). Signing in again goes through a full logout first, so the
// provider's session ends too and the app cannot loop back in automatically.
const SessionEnded = () => {
  const { t } = useI18n();
  const { signOut } = useAuth();
  return (
    <main className="login">
      <section className="card login__card" aria-labelledby="ended-title">
        <p className="brand">{t('app.name')}</p>
        <h1 id="ended-title">{t('session.endedTitle')}</h1>
        <p className="muted">{t('session.endedText')}</p>
        <button type="button" className="button button--primary button--block" onClick={() => signOut()}>
          {t('session.signInAgain')}
        </button>
      </section>
    </main>
  );
};

// The signed-in Hub: loads the current user once, then routes between pages
export const SignedInShell = () => {
  const { t } = useI18n();
  const { signOut, getAccessToken } = useAuth();
  const { pathname } = useLocation();
  const [sessionEnded, setSessionEnded] = useState(false);
  const [companies, setCompanies] = useState({ status: 'loading', data: [] });
  const [selectedId, setSelectedId] = useState(storedCompany);
  // Read at call time, so the memoized client always sends the current company
  const tenantId = useRef(null);
  const onTenantForbidden = useRef(() => {});
  const api = useMemo(() => createApiClient({
    basePath: config.apiBasePath,
    getAccessToken,
    getTenantId: () => tenantId.current,
    onUnauthorized: () => setSessionEnded(true),
    onTenantForbidden: () => onTenantForbidden.current(),
  }), [getAccessToken]);
  const [me, setMe] = useState({ status: 'loading', data: null });

  // The first load shows a loading state; later reloads (after editing your
  // own profile) keep the current page and only swap the data
  const loadMe = useCallback(async ({ background = false } = {}) => {
    if (!background) setMe({ status: 'loading', data: null });
    try {
      setMe({ status: 'ok', data: await api('/identity/v1/me', { tenant: false }) });
    } catch (err) {
      if (!background && err.status !== 401) setMe({ status: 'error', data: null });
    }
  }, [api]);

  useEffect(() => { loadMe(); }, [loadMe]);

  const loadCompanies = useCallback(async () => {
    try {
      setCompanies({ status: 'ok', data: await api('/identity/v1/me/companies', { tenant: false }) });
    } catch (err) {
      // A failed reload keeps the list already shown
      if (err.status !== 401) setCompanies((c) => (c.status === 'ok' ? c : { status: 'error', data: [] }));
    }
  }, [api]);

  // After /me, which creates the account that /me/companies needs
  useEffect(() => { if (me.status === 'ok') loadCompanies(); }, [me.status, loadCompanies]);

  const selectCompany = useCallback((id) => {
    setSelectedId(id);
    storeCompany(id);
  }, []);

  // A 403 may also be a missing role (not an admin), so only refresh the list: a
  // company the user left drops out of it, and the selection falls back below
  onTenantForbidden.current = () => loadCompanies();

  const company = companies.data.find((c) => c.id === selectedId) ?? companies.data[0] ?? null;
  tenantId.current = company?.id ?? null;

  const reloadMe = useCallback(() => loadMe({ background: true }), [loadMe]);
  const shell = useMemo(() => ({
    api, me: me.data, reloadMe, companies: companies.data, company, selectCompany, reloadCompanies: loadCompanies,
  }), [api, me.data, reloadMe, companies.data, company, selectCompany, loadCompanies]);
  if (sessionEnded) return <SessionEnded />;

  const admin = isAdmin(me.data);
  const userParams = matchPath('/admin/users/:id', pathname);
  const app = appAt(pathname);

  const retry = (message, onClick) => (
    <div className="alert" role="alert">
      <p>{t(message)}</p>
      <button type="button" className="button" onClick={onClick}>{t('home.retry')}</button>
    </div>
  );

  let page;
  if (me.status === 'loading') page = <p className="muted" role="status">{t('home.loading')}</p>;
  else if (me.status === 'error') page = retry('home.error', () => loadMe());
  else if (pathname.startsWith('/admin') && !admin) page = <p className="alert" role="alert">{t('admin.forbidden')}</p>;
  else if (matchPath('/admin/users', pathname)) page = <UsersPage />;
  else if (userParams) page = <UserPage key={userParams.id} id={userParams.id} />;
  else if (companies.status === 'loading') page = <p className="muted" role="status">{t('home.loading')}</p>;
  else if (companies.status === 'error') page = retry('company.loadError', () => loadCompanies());
  else if (!company) page = <CreateCompanyPage first />;
  else if (matchPath('/companies/new', pathname)) page = <CreateCompanyPage />;
  else if (matchPath('/company/members', pathname)) page = <MembersPage />;
  else if (matchPath('/profile', pathname)) page = <ProfilePage />;
  else if (app) page = <AppPage app={app} />;
  else page = <HomePage />;

  return (
    <ShellContext.Provider value={shell}>
      <div className="shell">
        <header className="topbar">
          <nav className="topbar__nav" aria-label={t('nav.main')}>
            <Link to="/" className="brand">{t('app.name')}</Link>
            {company && (
              <Link to="/company/members" className="topbar__link" aria-current={pathname === '/company/members' ? 'page' : undefined}>
                {t('nav.members')}
              </Link>
            )}
            {admin && (
              <Link to="/admin/users" className="topbar__link" aria-current={pathname.startsWith('/admin/users') ? 'page' : undefined}>
                {t('nav.users')}
              </Link>
            )}
          </nav>
          <div className="topbar__actions">
            <CompanySwitch />
            <LocaleSwitch />
            <button type="button" className="button" onClick={() => signOut()}>{t('nav.signOut')}</button>
            <Link to="/profile" className="avatar" aria-label={t('nav.profile')} title={t('nav.profile')} aria-current={pathname === '/profile' ? 'page' : undefined}>
              <Icon name="user" size={20} />
            </Link>
          </div>
        </header>
        {/* Remounts the page on a company switch, so nothing from the previous company stays on screen */}
        <main className="content" key={company?.id}>{page}</main>
      </div>
    </ShellContext.Provider>
  );
};
