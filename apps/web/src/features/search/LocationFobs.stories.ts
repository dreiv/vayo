import type { Meta, StoryObj } from '@storybook/vue3-vite';

import LocationFobs from '#/features/search/LocationFobs.vue';

const meta = {
  title: 'Search/LocationFobs',
  component: LocationFobs,
} satisfies Meta<typeof LocationFobs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoneSelected: Story = {
  args: { query: '' },
};

export const TownSelected: Story = {
  args: { query: 'Brașov' },
};
