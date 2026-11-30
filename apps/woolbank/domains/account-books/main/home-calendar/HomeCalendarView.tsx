'use client';

import * as stylex from '@stylexjs/stylex';
import { type ISODate, WeekCalendar, type WeekCalendarWeek } from '@wds';
import { type DayAmount, DayMeta } from './DayMeta';
import { WeekSummaryRow } from './WeekSummaryRow';

/** 홈 달력의 주 시작 요일 — 월요일. 상단 주간 예산 카드(서버 월~일 집계)와 같은 주 기준이어야 수치가 맞물린다 */
export const WEEK_STARTS_ON = 1;

/** 'YYYY-MM-DD' → 그날의 지출·수입 합 */
export type DayAmountMap = Record<ISODate, DayAmount>;
/** 주 시작일(월요일 'YYYY-MM-DD') → 그 주 예산 사용액(서버 집계). 아직 못 받은 주는 비어 있다 */
export type WeekSpentMap = Partial<Record<ISODate, number>>;

export interface HomeCalendarViewProps {
  month: string;
  selectedDate: ISODate;
  today?: ISODate;
  expanded: boolean;
  dayAmounts: DayAmountMap;
  weekSpent: WeekSpentMap;
  onExpandedChange: (expanded: boolean) => void;
  onSelectDate: (date: ISODate) => void;
}

const styles = stylex.create({
  root: {
    paddingTop: '1.6rem',
    paddingBottom: '0.4rem',
  },
});

const sumWeekIncome = (week: WeekCalendarWeek, dayAmounts: DayAmountMap) =>
  week.dates.reduce((acc, date) => acc + (dayAmounts[date]?.income ?? 0), 0);

/**
 * 가계부 홈 달력 — wds WeekCalendar 에 일별 금액 축약과 주 합계 행을 붙인 뷰.
 * 주는 월~일로 자르고, 주 합계 행의 지출은 상단 주간 예산 카드와 같은 서버 집계(`weekSpent`)를 쓴다 —
 * 월~일 7일 전부, 수입·예산 제외 항목·정기지출 자동등록분 제외. 그래서 셀의 일별 금액 합과 다를 수 있다.
 * 수입만 이달 목록(`dayAmounts`)을 더한다. 데이터는 props 로 받아 스토리에서 고정할 수 있다.
 * @component
 */
export const HomeCalendarView = ({
  month,
  selectedDate,
  today,
  expanded,
  dayAmounts,
  weekSpent,
  onExpandedChange,
  onSelectDate,
}: HomeCalendarViewProps) => (
  <WeekCalendar
    month={month}
    selectedDate={selectedDate}
    today={today}
    expanded={expanded}
    weekStartsOn={WEEK_STARTS_ON}
    onExpandedChange={onExpandedChange}
    onSelectDate={onSelectDate}
    renderDayMeta={(date, { isOutsideMonth }) => (isOutsideMonth ? null : <DayMeta {...dayAmounts[date]} />)}
    renderWeekSummary={(week) => {
      const spent = weekSpent[week.dates[0]];

      // 서버 응답 전(undefined)이거나 예산 사용액이 없는 주는 행을 그리지 않는다
      if (!spent) {
        return null;
      }

      return <WeekSummaryRow weekIndex={week.index} spent={spent} income={sumWeekIncome(week, dayAmounts)} />;
    }}
    xstyle={styles.root}
  />
);
