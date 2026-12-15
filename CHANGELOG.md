# Changelog

All notable changes to this repository are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Initial repository scaffold.
- Manifests for Process planning, Inventory and Production; the home page
  shows a tile per application, each opening its route under `/apps/<id>`.
- Icons from [Lucide](https://lucide.dev) (`lucide-react`) through the shared
  `Icon` component; manifests name their icon.
- Profile page at `/profile`, opened from the round avatar in the top bar;
  the profile moved off the home page. The language switch shows a short code
  and the company switcher has a fixed width, so the top bar keeps its size in
  both languages.
- Company switcher in the header (remembered per browser), a "Create your
  company" page for users without a company and "New company" in the
  switcher; the API client sends the selected company as `X-Tenant-Id`, and a
  `403` on such a call reloads the companies (a removed member falls back to
  another company; a member without the admin role keeps theirs).
- Members page (`/company/members`): members with role; admins change roles,
  remove members, invite existing users by email and revoke pending
  invitations; anyone can leave. Invitations to the signed-in user are shown
  on the start and "Create your company" pages and can be accepted (switches
  to that company) or declined.
- Sign-in with Keycloak (authorization code flow with PKCE, `oidc-client-ts`),
  sign-out, and token renewal with the refresh token.
- Signed-out users go straight to the CompanyCentral sign-in page (Keycloak
  with our theme); the app's own screen is only a fallback when sign-in fails.
- Bilingual (sl/en) fallback login screen and signed-in page with the profile from
  `GET /api/identity/v1/me`; language switch remembered per browser.
- Runtime configuration through `/config.js` (`OIDC_AUTHORITY`, `OIDC_CLIENT_ID`).
- Vite dev proxy from `/api` to the gateway; shared API client with
  problem-document errors; base styles with light and dark themes.
- Unit tests with Vitest (`npm test`).
- User administration for platform admins: user list with search, status
  filter and paging; edit name and email; delete with typed confirmation.
  "Users" appears in the navigation only for the `platform-admin` role.
- History-based routing in the Hub shell; a session the backend no longer
  accepts (for example a deleted account) shows a "session ended" screen
  whose button signs out fully, so sign-in can never loop.
- Error boundary: an unexpected error shows a message instead of a blank page.
- Container image: static build on unprivileged nginx with SPA fallback, runtime
  `/config.js` from the environment and an optional `/api` proxy (`GATEWAY_URL`);
  published to `ghcr.io/rsocc26/web` by CI on merge to `main`.

### Fixed

- Logout was overtaken by an automatic sign-in and did not end the session.
- 401 handling lives in the shared API client for every page; a failed
  background token renewal no longer drops a still-valid session; concurrent
  refreshes share one request.
- Saving your own profile no longer unloads the page; the form shows the
  values the server stored; typing spaces in search keeps the current page; a
  malformed URL no longer crashes the app; dates are formatted in one place.
