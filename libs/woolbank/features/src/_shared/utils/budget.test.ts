import { isBudgetSpending } from './budget';

const expenditure = { type: 'EXPENDITURE' as const, isDisabledBudget: false, isRegularExpenditure: false };

describe('isBudgetSpending', () => {
  it('일반 지출만 예산 사용액에 잡힌다', () => {
    expect(isBudgetSpending(expenditure)).toBe(true);
  });

  it('수입·예산 제외·정기지출 자동 등록분은 뺀다', () => {
    expect(isBudgetSpending({ ...expenditure, type: 'INCOME' })).toBe(false);
    expect(isBudgetSpending({ ...expenditure, isDisabledBudget: true })).toBe(false);
    expect(isBudgetSpending({ ...expenditure, isRegularExpenditure: true })).toBe(false);
  });
});
