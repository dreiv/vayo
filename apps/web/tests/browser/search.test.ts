import { http } from 'msw';
import { describe, expect, it } from 'vite-plus/test';
import { userEvent } from 'vite-plus/test/browser';

import { worker } from '#/mocks/browser.ts';
import { problem } from '#/mocks/handlers.ts';

import { expectNoAxeViolations } from './support/a11y.ts';
import { renderApp } from './support/app.ts';

describe('search', () => {
  it('puts a text search in the URL and starts again at page 1', async () => {
    const { screen, router } = await renderApp('/?page=2');
    await expect.element(screen.getByRole('status')).toMatchTextContent('page 2 of 3');

    await screen.getByRole('searchbox', { name: 'Hotel name or town' }).fill('harbour');
    await userEvent.keyboard('{Enter}');

    await expect.element(screen.getByRole('status')).toMatchTextContent(/^1 hotel$/);
    await expect.element(screen.getByRole('link', { name: 'Harbour View' })).toBeVisible();
    expect(router.currentRoute.value.query).toEqual({ query: 'harbour' });
  });

  it('filters by town with a fob, and releases it on a second press', async () => {
    const { screen, router } = await renderApp('/');
    const fob = screen.getByRole('button', { name: 'Constanța' });

    await fob.click();

    await expect.element(screen.getByRole('status')).toMatchTextContent(/^10 hotels$/);
    await expect.element(fob).toHaveAttribute('aria-pressed', 'true');

    await expect.element(screen.getByRole('searchbox')).toHaveValue('Constanța');
    expect(router.currentRoute.value.query).toEqual({ query: 'Constanța' });
    await expectNoAxeViolations();

    await fob.click();

    await expect.element(screen.getByRole('status')).toMatchTextContent(/^30 hotels/);
    await expect.element(fob).toHaveAttribute('aria-pressed', 'false');
    expect(router.currentRoute.value.query).toEqual({});
  });

  it('pages through the results and keeps the focus in the pager', async () => {
    const { screen, router } = await renderApp('/');
    const pager = screen.getByRole('navigation', { name: 'Result pages' });
    const next = pager.getByRole('button', { name: 'Next Page' });

    await next.click();

    await expect.element(screen.getByRole('status')).toHaveTextContent('30 hotels, page 2 of 3');
    await expect.element(screen.getByRole('link', { name: 'Guesthouse 12' })).toBeVisible();
    await expect
      .element(pager.getByRole('button', { name: 'Page 2' }))
      .toHaveAttribute('aria-current', 'page');
    await expect.element(next).toHaveFocus();
    expect(router.currentRoute.value.query).toEqual({ page: '2' });
    await expectNoAxeViolations();
  });

  it('keeps a later page while shorter results are still on screen', async () => {
    const { screen, router } = await renderApp('/?query=harbour');
    await expect.element(screen.getByRole('status')).toMatchTextContent(/^1 hotel$/);

    await router.push('/?page=3');

    await expect.element(screen.getByRole('status')).toHaveTextContent('30 hotels, page 3 of 3');
    expect(router.currentRoute.value.query).toEqual({ page: '3' });
  });

  it('corrects a page past the end without adding a history entry', async () => {
    const { screen, router } = await renderApp('/?query=harbour');
    await expect.element(screen.getByRole('status')).toMatchTextContent(/^1 hotel$/);

    await router.push('/?page=9');

    await expect.element(screen.getByRole('status')).toMatchTextContent('page 3 of 3');
    expect(router.currentRoute.value.query).toEqual({ page: '3' });

    router.back();

    // One step back is the earlier search, not the page that did not exist.
    await expect.element(screen.getByRole('searchbox')).toHaveValue('harbour');
    expect(router.currentRoute.value.query).toEqual({ query: 'harbour' });
  });

  it('says when nothing matches', async () => {
    const { screen, router } = await renderApp('/?query=zzz&page=4');

    await expect.element(screen.getByRole('status')).toHaveTextContent('No hotels match “zzz”.');
    await expect.element(screen.getByRole('navigation')).not.toBeInTheDocument();
    await expect.poll(() => router.currentRoute.value.query).toEqual({ query: 'zzz' });
    await expectNoAxeViolations();
  });

  it('offers a retry when the list fails to load', async () => {
    worker.use(
      http.get('*/api/v1/hotels', () => problem(500, 'Internal Server Error'), { once: true }),
    );
    const { screen } = await renderApp('/');

    await expect
      .element(screen.getByRole('alert'))
      .toMatchTextContent('We could not load the hotels.');
    await expectNoAxeViolations();

    await screen.getByRole('button', { name: 'Try again' }).click();

    await expect.element(screen.getByRole('status')).toMatchTextContent('30 hotels');
  });
});
