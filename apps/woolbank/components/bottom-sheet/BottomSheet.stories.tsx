import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import dayjs from 'dayjs';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ToggleTab } from '../toggle-tab/ToggleTab';
import { BottomSheet } from './BottomSheet';

/**
 * 공용 하단 시트(메뉴·금액·날짜·날짜+시간)와 토글 탭 — 다크 토큰 적용 확인용.
 * 시트는 #modalDeem 포털에 그려지므로 play 는 document.body 에서 찾는다.
 */
const meta: Meta = {
  title: 'components/bottom-sheet/BottomSheet',
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/account-books/save' } },
  },
};

export default meta;

type Story = StoryObj;

const MENUS = [
  { type: '2026-11', value: '2026년 11월' },
  { type: '2026-10', value: '2026년 10월' },
  { type: '2026-09', value: '2026년 9월' },
];

export const 메뉴_시트: Story = {
  render: () => (
    <BottomSheet.Menu
      title='월 선택하기'
      menus={MENUS}
      activeMenuType='2026-11'
      visible
      oncloseModal={fn()}
      onEditClick={fn()}
    />
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByText('월 선택하기')).toBeInTheDocument();
    await expect(body.getByText('2026년 10월')).toBeInTheDocument();
  },
};

export const 금액_시트: Story = {
  render: () => (
    <BottomSheet.Amount title='금액 입력' visible currentAmount={123000} oncloseModal={fn()} onComplete={fn()} />
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByText('금액 입력')).toBeInTheDocument();
    await userEvent.click(body.getByText('7'));
  },
};

export const 날짜_시트: Story = {
  render: () => <BottomSheet.Date visible date={new Date('2026-11-06')} onclose={fn()} onDateChange={fn()} />,
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await expect((await body.findAllByText('6')).length).toBeGreaterThan(0);
  },
};

export const 날짜_시간_시트: Story = {
  render: () => (
    <BottomSheet.DateTime visible date={dayjs('2026-11-06T14:30:00')} onClose={fn()} onChangeDateTime={fn()} />
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByText('시간 선택')).toBeInTheDocument();
  },
};

const ToggleTabDemo = () => {
  const [value, setValue] = useState('EXPENDITURE');
  const tabs = [
    { type: 'INCOME', name: '수입' },
    { type: 'EXPENDITURE', name: '지출' },
  ];

  return (
    <div style={{ padding: '2rem 1.6rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <ToggleTab tabs={tabs} value={value} onChangeTab={(tab) => setValue(tab.type)} />
      <ToggleTab tabs={tabs} value={value} useOutline={false} onChangeTab={(tab) => setValue(tab.type)} />
      <ToggleTab tabs={tabs} value={value} useListType onChangeTab={(tab) => setValue(tab.type)} />
    </div>
  );
};

export const 토글_탭: Story = {
  render: () => <ToggleTabDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getAllByRole('button', { name: '수입' })[0]);
    await expect(canvas.getAllByRole('button', { name: '수입' })).toHaveLength(3);
  },
};

export const 메뉴_시트_다크: Story = { ...메뉴_시트, globals: { theme: 'dark' } };
export const 금액_시트_다크: Story = { ...금액_시트, globals: { theme: 'dark' } };
export const 날짜_시트_다크: Story = { ...날짜_시트, globals: { theme: 'dark' } };
export const 날짜_시간_시트_다크: Story = { ...날짜_시간_시트, globals: { theme: 'dark' } };
export const 토글_탭_다크: Story = { ...토글_탭, globals: { theme: 'dark' } };
