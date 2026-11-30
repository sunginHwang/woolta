import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { ScheduledPaymentBottomSheet } from './ScheduledPaymentBottomSheet';

const meta: Meta<typeof ScheduledPaymentBottomSheet> = {
  title: 'domains/account-books/save/ScheduledPaymentBottomSheet',
  component: ScheduledPaymentBottomSheet,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/account-books/save' } },
  },
  args: {
    is_open: true,
    setSaveScheduledPayments: fn(),
    onCloseModal: fn(),
  },
};

export default meta;

type Story = StoryObj<typeof ScheduledPaymentBottomSheet>;

export const 반복: Story = {
  play: async ({ canvasElement, args }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole('dialog', { name: '반복/할부' });
    const save = within(dialog).getByRole('button', { name: '저장' });

    await expect(save).toBeDisabled();
    await userEvent.type(within(dialog).getByLabelText('매월 지출일'), '15');
    await expect(save).toBeEnabled();
    await userEvent.click(save);
    await expect(args.setSaveScheduledPayments).toHaveBeenCalledWith({
      scheduledPaymentDay: 15,
      scheduledPaymentType: 'REPEAT',
      installmentMonth: 0,
    });
  },
};

export const 할부: Story = {
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole('dialog', { name: '반복/할부' });

    await userEvent.click(within(dialog).getByRole('radio', { name: '할부' }));
    await userEvent.type(await within(dialog).findByLabelText('매월 할부 지출일'), '10');
    const save = within(dialog).getByRole('button', { name: '저장' });
    await expect(save).toBeDisabled();
    await userEvent.type(within(dialog).getByLabelText('할부 개월 수'), '12');
    await waitFor(() => expect(save).toBeEnabled());
  },
};

export const 다크: Story = {
  globals: { theme: 'dark' },
};
