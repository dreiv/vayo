import type { Meta, StoryObj } from '@storybook/vue3-vite';

import SearchForm from '#/features/search/SearchForm.vue';

const meta = {
  title: 'Search/SearchForm',
  component: SearchForm,
} satisfies Meta<typeof SearchForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  args: { query: '' },
};

export const WithQuery: Story = {
  args: { query: 'Harbour' },
};
