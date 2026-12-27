import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { delay, http } from 'msw';

import App from '#/App.vue';
import { problem } from '#/mocks/handlers.ts';

// The whole app, so the page is seen with its header, at the route in `parameters.route`.
const meta = {
  title: 'Pages/Search',
  component: App,
  parameters: { layout: 'fullscreen', route: '/' },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstPage: Story = {
  play: async ({ canvas }) => {
    await canvas.findByText('30 hotels, page 1 of 3');
  },
};

export const SecondPage: Story = {
  parameters: { route: '/?page=2' },
  play: async ({ canvas }) => {
    await canvas.findByText('30 hotels, page 2 of 3');
  },
};

export const FilteredByTown: Story = {
  parameters: { route: '/?query=Brașov' },
  play: async ({ canvas }) => {
    await canvas.findByText('10 hotels');
  },
};

export const NoResults: Story = {
  parameters: { route: '/?query=zzzz' },
  play: async ({ canvas }) => {
    await canvas.findByText('No hotels match “zzzz”.');
  },
};

export const Loading: Story = {
  parameters: {
    msw: [
      http.get('*/api/v1/hotels', async () => {
        await delay('infinite');
        return undefined;
      }),
    ],
  },
  play: async ({ canvas }) => {
    await canvas.findByText('Loading hotels…');
  },
};

export const LoadError: Story = {
  parameters: {
    msw: [http.get('*/api/v1/hotels', () => problem(500, 'Internal Server Error'))],
  },
  play: async ({ canvas }) => {
    await canvas.findByText('We could not load the hotels.');
  },
};
