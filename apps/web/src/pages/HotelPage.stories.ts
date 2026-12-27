import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { delay, http } from 'msw';

import App from '#/App.vue';
import { problem } from '#/mocks/handlers.ts';

// The whole app, so the page is seen with its header, at the route in `parameters.route`.
const meta = {
  title: 'Pages/Hotel',
  component: App,
  parameters: { layout: 'fullscreen', route: '/hotels/5b0c8f0e-2a4d-4a52-9d5e-6b1f0c3a7e11' },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Found: Story = {
  play: async ({ canvas }) => {
    await canvas.findByRole('heading', { level: 1, name: 'Harbour View' });
  },
};

export const NotFound: Story = {
  parameters: { route: '/hotels/00000000-0000-4000-8000-000000000000' },
  play: async ({ canvas }) => {
    await canvas.findByRole('heading', { level: 1, name: 'Hotel not found' });
  },
};

export const Loading: Story = {
  parameters: {
    msw: [
      http.get('*/api/v1/hotels/:hotelId', async () => {
        await delay('infinite');
        return undefined;
      }),
    ],
  },
  play: async ({ canvas }) => {
    await canvas.findByText('Loading hotel…');
  },
};

export const LoadError: Story = {
  parameters: {
    msw: [http.get('*/api/v1/hotels/:hotelId', () => problem(500, 'Internal Server Error'))],
  },
  play: async ({ canvas }) => {
    await canvas.findByRole('heading', { level: 1, name: 'We could not load this hotel' });
  },
};
