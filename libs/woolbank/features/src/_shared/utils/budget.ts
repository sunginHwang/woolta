import type { AccountBook } from '../hooks/useAccountBookListQuery';

type BudgetFields = Pick<AccountBook, 'type' | 'isDisabledBudget' | 'isRegularExpenditure'>;

/**
 * 주간 예산 사용액에 잡히는 항목인가 — 서버 `weeklyBudgetUsage` 집계와 같은 규칙.
 * 수입, 예산 제외(isDisabledBudget), 정기지출 자동 등록분(isRegularExpenditure)은 뺀다.
 */
export const isBudgetSpending = (item: BudgetFields) =>
  item.type === 'EXPENDITURE' && !item.isDisabledBudget && !item.isRegularExpenditure;
