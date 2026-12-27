import { describe, expect, it } from 'vite-plus/test';

import { expectNoAxeViolations } from './support/a11y.ts';
import { renderApp } from './support/app.ts';

describe('app', () => {
  it('lists the first page of hotels, accessibly', async () => {
    const { screen } = await renderApp('/');

    await expect.element(screen.getByRole('status')).toHaveTextContent('30 hotels, page 1 of 3');
    await expect.element(screen.getByRole('link', { name: 'Green Courtyard' })).toBeVisible();
    expect(document.title).toBe('Search hotels · Vayo');
    await expectNoAxeViolations();
  });

  it('says so when there is no such page', async () => {
    const { screen } = await renderApp('/nowhere');

    await expect.element(screen.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    expect(document.title).toBe('Page not found · Vayo');
    await expectNoAxeViolations();
  });
});
