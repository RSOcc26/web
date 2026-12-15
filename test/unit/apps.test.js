import { test, expect } from 'vitest';
import { APPS, appAt } from '../../src/apps/index.js';
import { LOCALES, messages } from '../../src/shared/i18n/messages.js';

test('every app manifest follows the contract (docs/app-manifest.md)', () => {
  for (const app of APPS) {
    expect(app.id).toMatch(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/);
    expect(app.entryRoute).toBe(`/apps/${app.id}`);
    expect(app.version).toMatch(/^\d+\.\d+\.\d+$/);
    for (const locale of LOCALES) {
      expect(app.name[locale]).toBeTruthy();
      expect(messages[locale][`apps.${app.id}.description`]).toBeTruthy();
    }
  }
  expect(new Set(APPS.map((app) => app.id)).size).toBe(APPS.length);
});

test('appAt matches an app route and its sub-routes only', () => {
  expect(appAt('/apps/workflow').id).toBe('workflow');
  expect(appAt('/apps/workflow/articles').id).toBe('workflow');
  expect(appAt('/apps/workflowx')).toBeUndefined();
  expect(appAt('/')).toBeUndefined();
});

test('every app icon is one the Icon component knows', async () => {
  const { renderToString } = await import('react-dom/server');
  const { createElement } = await import('react');
  const { Icon } = await import('../../src/shared/components/Icon.jsx');
  const fallback = renderToString(createElement(Icon, { name: 'none' }));
  for (const app of APPS) expect(renderToString(createElement(Icon, { name: app.icon }))).not.toBe(fallback);
});
