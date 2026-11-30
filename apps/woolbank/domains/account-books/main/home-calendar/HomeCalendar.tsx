'use client';

import { getWeekRows, type ISODate } from '@wds';
import { toIsoDate, useWeeklyBudgetUsageByWeek } from '@woolta/woolbank-features';
import { useMemo } from 'react';
import { useAccountBookList } from '../_common/hooks/useAccountBookList';
import { type DayAmountMap, HomeCalendarView, WEEK_STARTS_ON, type WeekSpentMap } from './HomeCalendarView';

interface Props {
  month: string;
  selectedDate: ISODate;
  today: ISODate;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onSelectDate: (date: ISODate) => void;
}

/**
 * 달력 컨테이너 — 이달 목록의 일별 합계를 날짜 키 맵으로 바꾸고, 주 합계 행에 쓸 주별 예산 사용액을
 * 서버에서 받아 뷰에 넘긴다. 리스트 그룹(`days`)과 같은 로컬 일 기준이라 ISO 를 다시 파싱하지 않는다.
 * @component
 */
export const HomeCalendar = ({ month, ...viewProps }: Props) => {
  const { accountBookListGroupByDay } = useAccountBookList();
  // 달력이 그리는 주와 같은 행 — 각 주 월요일로 그 주의 예산 사용액을 묻는다
  const weekStarts = useMemo(() => getWeekRows(month, WEEK_STARTS_ON).map((week) => week.dates[0]), [month]);
  const usageByWeek = useWeeklyBudgetUsageByWeek(weekStarts);

  const dayAmounts = useMemo<DayAmountMap>(
    () =>
      Object.fromEntries(
        accountBookListGroupByDay.map((group) => [
          toIsoDate(month, group.days),
          { expense: group.expenditureAmount, income: group.incomeAmount },
        ]),
      ),
    [accountBookListGroupByDay, month],
  );
  const weekSpent: WeekSpentMap = Object.fromEntries(
    weekStarts.map((weekStart) => [weekStart, usageByWeek[weekStart]?.spent]),
  );

  return <HomeCalendarView month={month} dayAmounts={dayAmounts} weekSpent={weekSpent} {...viewProps} />;
};
