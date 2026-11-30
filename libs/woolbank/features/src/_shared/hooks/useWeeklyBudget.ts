'use client';

// 주간 예산 화면 훅 — 쿼리키·fetcher 는 weeklyBudgetApi 가 소유하고 여기서는 Suspense 훅과 저장 뮤테이션만 감싼다.
import { useQueries, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useSaveWeeklyBudgetMutation as useGeneratedSaveWeeklyBudgetMutation } from '../api/gql.generated';
import { toWeekDateTime } from '../utils/format/date';
import {
  fetchWeeklyBudget,
  fetchWeeklyBudgetUsage,
  invalidateWeeklyBudget,
  type WeeklyBudgetUsage,
  weeklyBudgetKey,
  weeklyBudgetUsageKey,
} from './weeklyBudgetApi';

/** 설정된 주간 예산 금액. 미설정이면 0 */
export const useWeeklyBudget = () => {
  const { data, ...rest } = useSuspenseQuery({
    queryKey: weeklyBudgetKey(),
    queryFn: () => fetchWeeklyBudget(),
  });

  return { amount: data.amount, ...rest };
};

/**
 * 이번 주(월~일) 예산 사용 현황. 선택한 달과 무관하게 항상 오늘이 속한 주다 —
 * 과거 달을 넘겨보는 동안 "이번 주" 라벨이 바뀌면 오히려 혼란스럽다.
 */
export const useWeeklyBudgetUsage = () => {
  const { data, ...rest } = useSuspenseQuery({
    queryKey: weeklyBudgetUsageKey(),
    queryFn: () => fetchWeeklyBudgetUsage(),
    staleTime: 60 * 1000,
  });

  return { usage: data, ...rest };
};

/**
 * 여러 주차의 예산 사용 현황 — 홈 달력의 주 합계 행처럼 한 달치 주를 한꺼번에 볼 때.
 * 주마다 `weeklyBudgetUsage(dateTime)` 를 따로 묻되 쿼리키 접두사가 이번 주 카드와 같아 가계부 변경 시 함께 무효화된다.
 * Suspense 를 쓰지 않는다 — 접힌 달력에선 보이지 않는 행이라 요약·카드 렌더를 막을 이유가 없다.
 * @param weekStarts 각 주 월요일 'YYYY-MM-DD'
 * @returns 월요일 → 사용 현황. 아직 못 받은 주는 undefined
 */
export const useWeeklyBudgetUsageByWeek = (weekStarts: string[]): Partial<Record<string, WeeklyBudgetUsage>> => {
  const results = useQueries({
    queries: weekStarts.map((weekStart) => {
      const dateTime = toWeekDateTime(weekStart);

      return {
        queryKey: weeklyBudgetUsageKey(dateTime),
        queryFn: () => fetchWeeklyBudgetUsage(dateTime),
        staleTime: 60 * 1000,
      };
    }),
  });

  return Object.fromEntries(results.map((result, index) => [weekStarts[index], result.data]));
};

export const useInvalidateWeeklyBudget = () => {
  const queryClient = useQueryClient();

  return () => invalidateWeeklyBudget(queryClient);
};

export const useSaveWeeklyBudgetMutation = () => {
  const invalidate = useInvalidateWeeklyBudget();

  return useGeneratedSaveWeeklyBudgetMutation({ onSuccess: invalidate });
};
