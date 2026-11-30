import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { ISODate } from '@wds';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { type DayAmountMap, HomeCalendarView, type HomeCalendarViewProps, type WeekSpentMap } from './HomeCalendarView';

const DAY_AMOUNTS: DayAmountMap = {
  '2026-11-01': { expense: 4_703_505, income: 0 },
  '2026-11-02': { expense: 59_400, income: 0 },
  '2026-11-03': { expense: 54_000, income: 0 },
  '2026-11-04': { expense: 96_250, income: 0 },
  '2026-11-05': { expense: 34_749, income: 0 },
  '2026-11-06': { expense: 12_000, income: 264_000 },
  '2026-11-14': { expense: 54_000, income: 0 },
};

/**
 * 월요일 → 그 주 예산 사용액(서버 집계, 월~일 7일). 1주차(10/26~11/1)는 11/1 지출만,
 * 2주차는 셀 합 256,399원에서 정기지출 자동등록분 59,400원이 빠진 값 — 셀 합과 다른 게 정상이다.
 */
const WEEK_SPENT: WeekSpentMap = {
  '2026-10-26': 4_703_505,
  '2026-11-02': 196_999,
  '2026-11-09': 54_000,
};

type DemoProps = Pick<HomeCalendarViewProps, 'month' | 'today' | 'dayAmounts' | 'weekSpent'> & {
  initialExpanded?: boolean;
  initialSelected?: ISODate;
};

const Demo = ({ initialExpanded = false, initialSelected = '2026-11-06', ...rest }: DemoProps) => {
  const [expanded, setExpanded] = useState(initialExpanded);
  const [selectedDate, setSelectedDate] = useState<ISODate>(initialSelected);

  return (
    <HomeCalendarView
      {...rest}
      selectedDate={selectedDate}
      expanded={expanded}
      onExpandedChange={setExpanded}
      onSelectDate={setSelectedDate}
    />
  );
};

const meta: Meta<typeof Demo> = {
  title: 'domains/account-books/HomeCalendar',
  component: Demo,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/' } },
  },
  args: { month: '2026-11', today: '2026-11-07', dayAmounts: DAY_AMOUNTS, weekSpent: WEEK_SPENT },
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const 접힘: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 주는 월~일 — 상단 주간 예산 카드와 같은 기준
    const headers = canvas.getAllByRole('columnheader');
    await expect(headers[0]).toHaveTextContent('월');
    await expect(headers[6]).toHaveTextContent('일');
    // 선택한 주 한 줄만 — 11/6(금)이 속한 11/2(월)~11/8(일)
    await expect(canvas.getAllByRole('gridcell')).toHaveLength(7);
    await expect(canvas.getByRole('gridcell', { name: '11월 2일' })).toBeInTheDocument();
    await expect(canvas.getByRole('gridcell', { name: '11월 8일' })).toBeInTheDocument();
    await expect(canvas.getByText('−1.2만')).toBeInTheDocument();
    await expect(canvas.getByText('+26.4만')).toBeInTheDocument();
    // 접힌 상태에는 주차 합계가 없다 — 보이는 주(2주차)엔 그리지 않고, 접힌 주들의 합계는 aria-hidden 이라 접근 트리에 없다
    await expect(canvas.queryByText('2주차')).not.toBeInTheDocument();
    await expect(canvas.queryAllByRole('note')).toHaveLength(0);
  },
};

export const 펼침: Story = {
  args: { initialExpanded: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getAllByRole('gridcell').length).toBeGreaterThan(7);
    // 월요일 시작 6행 중 예산 사용액이 있는 1·2·3주차에만 합계 행
    await expect(canvas.getAllByRole('note')).toHaveLength(3);
    await expect(canvas.getByText('1주차')).toBeInTheDocument();
    // 1주차는 10/26(월)~11/1(일) — 서버가 준 주 사용액 그대로 (일~토였다면 11/1~7 합계)
    await expect(canvas.getByText('−4,703,505원')).toBeInTheDocument();
    // 수입이 있는 주는 "수입 · 지출" 라벨이 함께, 없는 주는 금액만.
    // 지출은 셀 합(−256,399원)이 아니라 예산 사용액 — 정기지출 자동등록분이 빠진다
    await expect(canvas.getByText('+264,000원')).toBeInTheDocument();
    await expect(canvas.getByText('−196,999원')).toBeInTheDocument();
    await expect(canvas.queryByText('−256,399원')).not.toBeInTheDocument();
    await expect(canvas.getByText('−54,000원')).toBeInTheDocument();
  },
};

export const 주_사용액_응답_전: Story = {
  args: { initialExpanded: true, weekSpent: {} },
  parameters: {
    docs: {
      description: {
        story:
          '서버의 주별 예산 사용액이 아직 없으면 합계 행을 그리지 않는다. 셀의 일별 금액은 이달 목록에서 바로 나온다.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getAllByRole('gridcell').length).toBeGreaterThan(7);
    await expect(canvas.getByText('−1.2만')).toBeInTheDocument();
    await expect(canvas.queryAllByRole('note')).toHaveLength(0);
  },
};

export const 펼치기_토글: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', { name: '한 달 전체 보기' });

    await userEvent.click(toggle);
    await expect(canvas.getByRole('button', { name: '이번 주만 보기' })).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText('2주차')).toBeInTheDocument();
  },
};

export const 다크: Story = {
  args: { initialExpanded: true },
  globals: { theme: 'dark' },
};
