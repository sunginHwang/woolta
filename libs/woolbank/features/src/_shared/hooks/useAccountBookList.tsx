'use client';

import { useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useAtomValue } from 'jotai';
import groupBy from 'lodash-es/groupBy';
import { useEffect } from 'react';
import { selectedAccountBookDateAtom } from '../stores/accountbookDate';
import { isBudgetSpending } from '../utils/budget';
import {
  type AccountBook,
  getAccountBookListQueryKey,
  prefetchAccountBookList,
  useAccountBookListQuery,
} from './useAccountBookListQuery';
import { weeklyBudgetUsageKeyPrefix } from './weeklyBudgetApi';

export type { AcccountBookType, AccountBook } from './useAccountBookListQuery';

export const useAccountBookList = () => {
  const queryClient = useQueryClient();
  const selectedAccountBookDate = useAtomValue(selectedAccountBookDateAtom);
  const queryKey = getAccountBookListQueryKey(selectedAccountBookDate);
  const { accountBookList, ...rest } = useAccountBookListQuery(selectedAccountBookDate);

  const accountBookListGroupByDay = getAccountListGroupByDay(accountBookList);
  const totalIncomeAmount = getTotalAmountbyType(accountBookList, 'INCOME');
  const totalExpenditureAmount = getTotalAmountbyType(accountBookList, 'EXPENDITURE');

  useEffect(() => {
    const oneMonthAgo = dayjs(selectedAccountBookDate).subtract(1, 'month').format('YYYY-MM');
    prefetchAccountBookList(queryClient, { selectedDate: oneMonthAgo });
  }, [queryClient, selectedAccountBookDate]);

  /** 지출이 바뀌면 이번 주 예산 사용액도 바뀐다. 구독자가 없는 화면(대시보드)에서는 no-op 이다. */
  const invalidateWeeklyBudgetUsage = () => queryClient.invalidateQueries({ queryKey: weeklyBudgetUsageKeyPrefix() });

  const set = (accountBookList: AccountBook[]) => {
    queryClient.setQueryData<AccountBook[]>(queryKey, accountBookList);
  };

  const add = (accountBook: AccountBook) => {
    queryClient.setQueryData<AccountBook[]>(queryKey, (prev = []) => [...prev, accountBook]);
    void invalidateWeeklyBudgetUsage();
  };

  const update = (accountBook: AccountBook) => {
    queryClient.setQueryData<AccountBook[]>(queryKey, (prev = []) => {
      return prev.map((item) => (accountBook.id === item.id ? accountBook : item));
    });
    void invalidateWeeklyBudgetUsage();
  };

  const remove = (removeId: string) => {
    queryClient.setQueryData<AccountBook[]>(queryKey, (prev = []) => {
      return prev.filter((item) => removeId !== item.id);
    });
    void invalidateWeeklyBudgetUsage();
  };

  return {
    accountBookList,
    totalIncomeAmount,
    totalExpenditureAmount,
    accountBookListGroupByDay,
    set,
    add,
    update,
    remove,
    ...rest,
  };
};

/**
 * 가계부 리스트의 총합금액 구하기 (소비, 지출) — budgetSpentAmount 는 그중 주간 예산에 잡히는 지출만
 */
function getDayAmountInfo(accountBookList: AccountBook[]) {
  return accountBookList.reduce(
    (prev, item) => {
      if (item.type === 'INCOME') {
        prev.incomeAmount += item.amount;
      } else {
        prev.expenditureAmount += item.amount;
      }
      if (isBudgetSpending(item)) {
        prev.budgetSpentAmount += item.amount;
      }
      return prev;
    },
    { incomeAmount: 0, expenditureAmount: 0, budgetSpentAmount: 0 },
  );
}

function getAccountListGroupByDay(accountBookList: AccountBook[]) {
  const accountBookListGroupDays = groupBy(accountBookList, (item) => dayjs(item.registerDateTime).format('D'));
  return Object.entries(accountBookListGroupDays)
    .map(([days, accountBookList]) => {
      const { incomeAmount, expenditureAmount, budgetSpentAmount } = getDayAmountInfo(accountBookList);

      return {
        accountBookList,
        expenditureAmount,
        incomeAmount,
        budgetSpentAmount,
        totalAmount: incomeAmount - expenditureAmount,
        days,
      };
    })
    .reverse();
}

function getTotalAmountbyType(accountBookList: AccountBook[], type: 'EXPENDITURE' | 'INCOME') {
  return accountBookList.reduce((prev, item) => {
    if (item.type === type) {
      return prev + item.amount;
    }

    return prev;
  }, 0);
}
