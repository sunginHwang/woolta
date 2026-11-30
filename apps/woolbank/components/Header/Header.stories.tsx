import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Header } from './Header';

const meta: Meta<typeof Header> = { component: Header };
export default meta;

type Story = StoryObj<typeof Header>;

export const 헤더_기본: Story = {
  args: {},
  parameters: {
    title: '헤더',
  },
};

export const 서브_헤더: Story = {
  args: {},
  parameters: {},
  render: () => <Header.Sub title='서브헤더' />,
};

export const 서브_헤더_다크: Story = { ...서브_헤더, globals: { theme: 'dark' } };
