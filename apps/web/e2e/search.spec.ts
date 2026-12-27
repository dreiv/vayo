import { hotels } from '../src/mocks/data.ts';
import { expect, expectNoAxeViolations, test } from './support/fixtures.ts';

// The stack fills the database with these; the API lists them by name.
const names = hotels.map(({ name }) => name);
const guesthouses = names.filter((name) => name.startsWith('Guesthouse'));
const inBrasov = hotels.filter(({ location }) => location === 'Brașov').map(({ name }) => name);

test('search, page, open a hotel and come back', async ({ page }) => {
  const status = page.getByRole('status');
  const results = page.getByRole('heading', { level: 2 });
  const title = page.getByRole('heading', { level: 1 });

  await page.goto('/');
  await expect(page).toHaveTitle('Search hotels · Vayo');
  await expect(status).toHaveText('30 hotels, page 1 of 3');
  await expect(results).toHaveText(names.slice(0, 12));
  await expectNoAxeViolations(page);

  await page.getByRole('searchbox', { name: 'Hotel name or town' }).fill('guesthouse');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page).toHaveURL('/?query=guesthouse');
  await expect(status).toHaveText('27 hotels, page 1 of 3');

  await page
    .getByRole('navigation', { name: 'Result pages' })
    .getByRole('button', { name: 'Next Page' })
    .click();
  await expect(page).toHaveURL('/?query=guesthouse&page=2');
  await expect(status).toHaveText('27 hotels, page 2 of 3');
  await expect(results).toHaveText(guesthouses.slice(12, 24));

  await page.getByRole('link', { name: 'Guesthouse 13' }).click();
  await expect(title).toHaveText('Guesthouse 13');
  await expect(page).toHaveTitle('Guesthouse 13 · Vayo');
  await expect(page.getByRole('article')).toContainText('13 Station Road');
  await expectNoAxeViolations(page);

  await page.getByRole('link', { name: 'Back to search' }).click();
  await expect(page).toHaveURL('/?query=guesthouse&page=2');
  await expect(status).toHaveText('27 hotels, page 2 of 3');

  // The browser's own back button walks the same history.
  await page.goBack();
  await expect(title).toHaveText('Guesthouse 13');
  await page.goBack();
  await expect(page).toHaveURL('/?query=guesthouse&page=2');
});

test('a town fob filters the list, and a second press releases it', async ({ page }) => {
  await page.goto('/');
  const fob = page.getByRole('button', { name: 'Brașov' });

  await fob.click();
  await expect(page.getByRole('status')).toHaveText(`${inBrasov.length} hotels`);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(inBrasov);
  await expect(fob).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL((url) => url.searchParams.get('query') === 'Brașov');
  await expectNoAxeViolations(page);

  await fob.click();
  await expect(page.getByRole('status')).toHaveText('30 hotels, page 1 of 3');
  await expect(page).toHaveURL('/');
});

test('a page past the end is corrected without adding history', async ({ page }) => {
  const status = page.getByRole('status');
  await page.goto('/');
  await expect(status).toHaveText('30 hotels, page 1 of 3');

  await page.goto('/?page=9');
  await expect(page).toHaveURL('/?page=3');
  await expect(status).toHaveText('30 hotels, page 3 of 3');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(names.slice(24));

  await page.goBack();
  await expect(page).toHaveURL('/');
});

test('says when nothing matches', async ({ page }) => {
  await page.goto('/?query=zzz');
  await expect(page.getByRole('status')).toHaveText('No hotels match “zzz”.');
  await expectNoAxeViolations(page);
});

test('works from the keyboard alone', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveText('30 hotels, page 1 of 3');

  await page.keyboard.press('Tab'); // the home link
  await page.keyboard.press('Tab');
  await expect(page.getByRole('searchbox')).toBeFocused();
  await page.keyboard.type('harbour');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('1 hotel');

  await page.keyboard.press('Tab'); // the Search button
  await page.keyboard.press('Tab'); // the town fobs are one tab stop
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Harbour View' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Harbour View');
});
