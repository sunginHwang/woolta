'use client';

import * as stylex from '@stylexjs/stylex';
import { type ISODate, WeekCalendar, type WeekCalendarWeek } from '@wds';
import { type DayAmount, DayMeta } from './DayMeta';
import { WeekSummaryRow } from './WeekSummaryRow';

/** 그날의 지출·수입 합(셀 표시용)과 예산 사용액(주 합계 행용) */
export interface HomeDayAmount extends DayAmount {
  /** 상단 주간 예산 카드와 같은 규칙의 지출 — 수입·예산 제외 항목·정기지출 자동등록분을 뺀 값 */
  spent: number;
}

/** 'YYYY-MM-DD' → 그날의 금액. 이달 날짜만 들어 있다 */
export type DayAmountMap = Record<ISODate, HomeDayAmount>;

export interface HomeCalendarViewProps {
  month: string;
  selectedDate: ISODate;
  today?: ISODate;
  expanded: boolean;
  dayAmounts: DayAmountMap;
  onExpandedChange: (expanded: boolean) => void;
  onSelectDate: (date: ISODate) => void;
}

const styles = stylex.create({
  root: {
    paddingTop: '1.6rem',
    paddingBottom: '0.4rem',
  },
});

/** 주 행의 날짜 중 이달 것만 더한다 — 앞뒤 달 날짜는 맵에 없어 0 이다(그 달의 주차만 보는 의도된 동작) */
const sumWeek = (week: WeekCalendarWeek, dayAmounts: DayAmountMap) =>
  week.dates.reduce(
    (acc, date) => {
      const amount = dayAmounts[date];
      if (amount) {
        acc.spent += amount.spent;
        acc.income += amount.income;
      }
      return acc;
    },
    { spent: 0, income: 0 },
  );

/**
 * 가계부 홈 달력 — wds WeekCalendar 에 일별 금액 축약과 주 합계 행을 붙인 뷰.
 * 주는 월~일로 자른다 — 위 주간 예산 카드(서버가 월~일로 집계)와 같은 주 기준이어야 수치가 맞물린다.
 * 주 합계 행의 지출은 카드와 같은 규칙의 예산 사용액(`spent`)이라 셀의 일별 지출 합과 다를 수 있다.
 * 데이터는 props 로 받아 스토리에서 고정할 수 있다.
 * @component
 */
export const HomeCalendarView = ({
  month,
  selectedDate,
  today,
  expanded,
  dayAmounts,
  onExpandedChange,
  onSelectDate,
}: HomeCalendarViewProps) => (
  <WeekCalendar
    month={month}
    selectedDate={selectedDate}
    today={today}
    expanded={expanded}
    weekStartsOn={1}
    onExpandedChange={onExpandedChange}
    onSelectDate={onSelectDate}
    renderDayMeta={(date, { isOutsideMonth }) =>
      isOutsideMonth ? null : <DayMeta expense={dayAmounts[date]?.expense} income={dayAmounts[date]?.income} />
    }
    renderWeekSummary={(week) => {
      const { spent, income } = sumWeek(week, dayAmounts);

      // 예산 사용액이 없는 주(정기지출 자동등록분만 있는 주 포함)는 행을 그리지 않는다 — 카드와 같은 규칙
      return spent > 0 ? <WeekSummaryRow weekIndex={week.index} spent={spent} income={income} /> : null;
    }}
    xstyle={styles.root}
  />
);
