import workflow from './workflow/manifest.json';
import inventory from './inventory/manifest.json';
import production from './production/manifest.json';

// shortcut: every app is shown; filter by the company's enabled apps once service-access serves them (.github#14)
export const APPS = [workflow, inventory, production];

export const appAt = (pathname) =>
  APPS.find((app) => pathname === app.entryRoute || pathname.startsWith(`${app.entryRoute}/`));
