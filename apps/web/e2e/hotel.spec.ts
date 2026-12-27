import { expect, expectNoAxeViolations, test } from './support/fixtures.ts';

test('an unknown hotel says so and links back', async ({ page }) => {
  // A real 404 from the API.
  await page.goto('/hotels/00000000-0000-4000-8000-000000000099');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hotel not found');
  await expect(page).toHaveTitle('Hotel not found · Vayo');
  await expectNoAxeViolations(page);

  await page.getByRole('link', { name: 'Back to search' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('status')).toHaveText('30 hotels, page 1 of 3');
});

test('a malformed hotel id is not found either', async ({ page }) => {
  // The API answers 400 to this one.
  await page.goto('/hotels/not-a-uuid');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hotel not found');
});

test('an unknown address shows the not-found page', async ({ page }) => {
  await page.goto('/nowhere');
  await expect(page).toHaveTitle('Page not found · Vayo');
  await expectNoAxeViolations(page);
});
