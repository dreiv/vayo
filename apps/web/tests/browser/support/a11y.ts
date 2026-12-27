import axe from 'axe-core';
import { expect } from 'vite-plus/test';

export async function expectNoAxeViolations() {
  const { violations } = await axe.run(document);
  const found = violations.map(
    ({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`,
  );
  expect(found).toEqual([]);
}
