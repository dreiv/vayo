import { http } from 'msw';
import { describe, expect, it } from 'vite-plus/test';

import { worker } from '#/mocks/browser.ts';
import { problem } from '#/mocks/handlers.ts';

import { expectNoAxeViolations } from './support/a11y.ts';
import { renderApp } from './support/app.ts';

describe('hotel page', () => {
  it('opens from the results and links back to the same search (D6)', async () => {
    const searches: string[] = [];
    // Records each list request, then lets the usual handler answer it.
    worker.use(
      http.get('*/api/v1/hotels', ({ request }) => {
        searches.push(new URL(request.url).search);
      }),
    );
    const { screen, router } = await renderApp('/?query=guest&page=2');

    await screen.getByRole('link', { name: 'Guesthouse 13' }).click();

    await expect
      .element(screen.getByRole('heading', { level: 1 }))
      .toHaveTextContent('Guesthouse 13');
    expect(document.title).toBe('Guesthouse 13 · Vayo');
    await expectNoAxeViolations();
    // Leaving must not run a search from the hotel page's URL.
    expect(searches).toEqual(['?page=2&pageSize=12&query=guest']);

    await screen.getByRole('link', { name: 'Back to search' }).click();

    await expect.element(screen.getByRole('status')).toHaveTextContent('27 hotels, page 2 of 3');
    expect(router.currentRoute.value.query).toEqual({ query: 'guest', page: '2' });
  });

  it('shows a failed load with a way back and never retries by itself (D7)', async () => {
    let requests = 0;
    worker.use(
      http.get('*/api/v1/hotels/:hotelId', () => {
        requests += 1;
        return problem(500, 'Internal Server Error');
      }),
    );
    const { screen } = await renderApp('/hotels/5b0c8f0e-2a4d-4a52-9d5e-6b1f0c3a7e11');

    await expect
      .element(screen.getByRole('alert'))
      .toMatchTextContent('We could not load this hotel');
    await expect.element(screen.getByRole('link', { name: 'Back to search' })).toBeVisible();
    expect(document.title).toBe('We could not load this hotel · Vayo');
    await expectNoAxeViolations();

    // Returning to the tab and reconnecting are what would refetch on their own.
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('online'));
    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(requests).toBe(1);
  });

  it.each([
    ['an unknown id', '/hotels/00000000-0000-4000-8000-000000000999'],
    ['an id that is not a UUID', '/hotels/nope'],
  ])('reports %s as not found', async (_case, path) => {
    const { screen } = await renderApp(path);

    await expect.element(screen.getByRole('heading', { name: 'Hotel not found' })).toBeVisible();
  });
});
