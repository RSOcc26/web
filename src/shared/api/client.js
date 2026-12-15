// An error response from the gateway, carrying its RFC 9457 problem document
export class ApiError extends Error {
  constructor(status, problem) {
    super(problem?.title ?? `Request failed with status ${status}`);
    this.status = status;
    this.problem = problem;
  }
}

// Calls the gateway on the same origin with the user's access token and the
// selected company as X-Tenant-Id (the gateway verifies membership and ignores
// it on routes that need no company).
// A missing token or a 401 means the session has ended: onUnauthorized is
// called once per failure, in one place for every page. A 403 on a call that
// named a company may mean the membership ended: onTenantForbidden.
export const createApiClient = ({
  basePath, getAccessToken, getTenantId = () => null, onUnauthorized = () => {}, onTenantForbidden = () => {},
  fetchImpl = (...args) => fetch(...args),
}) =>
  // tenant: false leaves out X-Tenant-Id, for calls that must work whatever company is selected
  async (path, { method = 'GET', body, signal, tenant = true } = {}) => {
    const token = await getAccessToken();
    if (!token) {
      onUnauthorized();
      throw new ApiError(401);
    }
    const headers = { accept: 'application/json', authorization: `Bearer ${token}` };
    if (body !== undefined) headers['content-type'] = 'application/json';
    const tenantId = tenant ? getTenantId() : null;
    if (tenantId) headers['x-tenant-id'] = tenantId;

    const res = await fetchImpl(`${basePath}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      if (res.status === 403 && tenantId) onTenantForbidden();
      let problem;
      try {
        problem = await res.json();
      } catch {
        // Not JSON; the status alone describes the failure
      }
      throw new ApiError(res.status, problem);
    }
    return res.status === 204 ? null : res.json();
  };
