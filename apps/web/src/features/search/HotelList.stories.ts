import type { Meta, StoryObj } from '@storybook/vue3-vite';

import HotelList from '#/features/search/HotelList.vue';
import { hotels } from '#/mocks/data.ts';

const meta = {
  title: 'Search/HotelList',
  component: HotelList,
} satisfies Meta<typeof HotelList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Cards: Story = {
  args: { hotels: hotels.slice(0, 6) },
};

export const LongText: Story = {
  args: {
    hotels: [
      {
        id: '5b0c8f0e-2a4d-4a52-9d5e-6b1f0c3a7e11',
        name: 'Harbour View',
        address: '1 Quay Street',
        location: 'Constanța',
        description:
          'Sea-facing rooms a short walk from the old port, with a long description that wraps onto several lines inside the card.',
      },
    ],
  },
};
