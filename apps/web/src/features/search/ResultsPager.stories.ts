import type { Meta, StoryObj } from '@storybook/vue3-vite';

import ResultsPager from '#/features/search/ResultsPager.vue';

const meta = {
  title: 'Search/ResultsPager',
  component: ResultsPager,
} satisfies Meta<typeof ResultsPager>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstPage: Story = {
  args: { page: 1, total: 120, pageSize: 12, settled: true },
};

export const LastPage: Story = {
  args: { page: 10, total: 120, pageSize: 12, settled: true },
};

export const MiddleOfMany: Story = {
  args: { page: 5, total: 120, pageSize: 12, settled: true },
};
