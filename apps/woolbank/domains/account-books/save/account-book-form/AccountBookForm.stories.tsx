import type { Decorator, Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { CATEGORY_FIXTURES, CATEGORY_IMAGE_FIXTURES } from '../_common/fixtures/categories';
import type { AccountBookSaveForm } from './_common/hooks/useAccountBookForm';
import { AccountBookForm } from './AccountBookForm';

/** 카테고리·아이콘 목록을 캐시에 미리 넣어 네트워크 없이 시트까지 렌더한다 */
const withSeededQueries: Decorator = (Story) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Number.POSITIVE_INFINITY } },
  });
  client.setQueryData(['AccountBookCategoryList'], CATEGORY_FIXTURES);
  client.setQueryData(['AccountBookCategoryImageList'], CATEGORY_IMAGE_FIXTURES);

  return (
    <QueryClientProvider client={client}>
      <Story />
    </QueryClientProvider>
  );
};

const EDIT_FORM: AccountBookSaveForm = {
  id: '101',
  title: '타코배달',
  amount: 44_650,
  memo: '점심에 동료들과',
  registerDateTime: dayjs('2026-11-04T12:30:00'),
  isDisabledBudget: false,
  category: CATEGORY_FIXTURES[0],
  type: 'EXPENDITURE',
};

const meta: Meta<typeof AccountBookForm> = {
  title: 'domains/account-books/save/AccountBookForm',
  component: AccountBookForm,
  decorators: [withSeededQueries],
  parameters: {
    layout: 'fullscreen',
    // parameters 는 깊은 병합이라 meta 에 query 를 두면 스토리에서 지울 수 없다 — 수정 모드 스토리에서만 id 를 준다
    nextjs: { appDirectory: true, navigation: { pathname: '/account-books/save' } },
  },
  args: {
    accountBookForm: EDIT_FORM,
    submitForm: fn(),
    removeAccountBookForm: fn(),
  },
};

export default meta;

type Story = StoryObj<typeof AccountBookForm>;

export const 수정: Story = {
  parameters: {
    // id 쿼리가 있으면 수정 모드 — 진입 시 금액 시트가 자동으로 열리지 않는다
    nextjs: { appDirectory: true, navigation: { pathname: '/account-books/save', query: { id: '101' } } },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('button', { name: '금액 입력' })).toHaveTextContent('44,650원');
    await expect(canvas.getByDisplayValue('타코배달')).toBeInTheDocument();
    await expect(canvas.getByText('외식/배달')).toBeInTheDocument();
    await expect(canvas.getByRole('switch', { name: '예산에서 제외' })).not.toBeChecked();
    await expect(canvas.getByRole('button', { name: '수정하기' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: '삭제' })).toBeInTheDocument();
  },
};

export const 작성: Story = {
  args: { accountBookForm: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('button', { name: '금액 입력' })).toHaveTextContent('0원');
    await expect(canvas.getByRole('button', { name: '작성하기' })).toBeDisabled();
  },
};

export const 반복할부_시트: Story = {
  args: { accountBookForm: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(canvas.getByText('반복/할부'));
    await waitFor(() => expect(body.getByRole('dialog', { name: '반복/할부' })).toBeInTheDocument());
  },
};

export const 카테고리_시트: Story = {
  parameters: {
    // id 쿼리가 있으면 수정 모드 — 진입 시 금액 시트가 자동으로 열리지 않는다
    nextjs: { appDirectory: true, navigation: { pathname: '/account-books/save', query: { id: '101' } } },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(canvas.getByText('카테고리'));
    const dialog = await body.findByRole('dialog', { name: '지출 카테고리' });
    await expect(within(dialog).getByRole('button', { name: /외식\/배달/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(within(dialog).getAllByRole('button', { pressed: false }).length).toBeGreaterThan(3);
  },
};

export const 다크: Story = {
  parameters: {
    // id 쿼리가 있으면 수정 모드 — 진입 시 금액 시트가 자동으로 열리지 않는다
    nextjs: { appDirectory: true, navigation: { pathname: '/account-books/save', query: { id: '101' } } },
  },
  globals: { theme: 'dark' },
};
