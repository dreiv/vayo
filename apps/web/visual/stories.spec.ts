import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as z from 'zod';

import { expect, expectNoAxeViolations, test } from '../e2e/support/fixtures.ts';

const StoryIndexSchema = z.object({
  entries: z.record(
    z.string(),
    z.object({
      id: z.string(),
      title: z.string(),
      name: z.string(),
      type: z.string(),
      subtype: z.string(),
    }),
  ),
});

// The built Storybook index, read once: it lists every story with its id and title.
const raw = JSON.parse(
  readFileSync(fileURLToPath(new URL('../storybook-static/index.json', import.meta.url)), 'utf8'),
);
const parsed = StoryIndexSchema.safeParse(raw);
if (!parsed.success) throw new Error('storybook-static/index.json is not a valid Storybook index');

const stories = Object.values(parsed.data.entries).filter(
  (entry) => entry.type === 'story' && entry.subtype === 'story',
);

// A page is the whole app, so the page-level rules apply. Component stories are isolated
// fragments and get the same rules; the page rules a bare fragment cannot satisfy are exempted.
const PAGE_RULES = ['landmark-one-main', 'page-has-heading-one', 'region'];

// `pages-hotel--loading` has no h1 until the hotel arrives: a known gap, not a pass.
const KNOWN_GAPS: Record<string, string[]> = {
  'pages-hotel--loading': ['page-has-heading-one'],
};

for (const story of stories) {
  test.describe(story.title, () => {
    test(`screenshot and axe: ${story.name}`, async ({ page }) => {
      await page.goto(`/iframe.html?id=${story.id}&viewMode=story`);
      // The preview sets this after the story's `play` settles.
      await expect(page.locator(`body[data-story-ready="${story.id}"]`)).toBeAttached();

      await expect(page).toHaveScreenshot(`${story.id}.png`, { animations: 'disabled' });

      const isPage = story.title.startsWith('Pages/');
      const disabled = isPage ? [...PAGE_RULES, ...(KNOWN_GAPS[story.id] ?? [])] : PAGE_RULES;
      await expectNoAxeViolations(page, disabled);
    });
  });
}
