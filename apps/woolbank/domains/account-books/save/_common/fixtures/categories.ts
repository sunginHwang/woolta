import type { AccountBookCategory } from '../hooks/useAccountBookCategories';

const image = (id: string, name: string) => ({
  id,
  name,
  imageUrl: `https://placehold.co/40x40?text=${encodeURIComponent(name)}`,
});

const category = (
  id: string,
  name: string,
  type: AccountBookCategory['type'],
  useStatistic: boolean,
): AccountBookCategory => ({
  id,
  name,
  type,
  useStatistic,
  accountBookCategoryImageId: Number(id),
  accountBookCategoryImage: image(id, name.slice(0, 1)),
});

/** 스토리용 카테고리 — 지출 6개, 수입 2개 */
export const CATEGORY_FIXTURES: AccountBookCategory[] = [
  category('1', '외식/배달', 'EXPENDITURE', true),
  category('2', '편의점 및 마트', 'EXPENDITURE', true),
  category('3', '카페(커피집)', 'EXPENDITURE', true),
  category('4', '교통', 'EXPENDITURE', true),
  category('5', '구독서비스', 'EXPENDITURE', false),
  category('6', '보험', 'EXPENDITURE', false),
  category('7', '월급', 'INCOME', true),
  category('8', '용돈', 'INCOME', true),
];

export const CATEGORY_IMAGE_FIXTURES = CATEGORY_FIXTURES.map((c) => c.accountBookCategoryImage);
