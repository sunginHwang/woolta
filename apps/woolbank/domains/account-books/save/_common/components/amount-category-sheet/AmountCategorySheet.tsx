'use client';

import { useToggle } from '@common';
import * as stylex from '@stylexjs/stylex';
import { BottomSheet, Button, IconPlus } from '@wds';
import {
  type AccountBookCategory,
  type AccountBookCategoryType,
  useAccountBookCategories,
} from '../../hooks/useAccountBookCategories';
import { CategoryItem } from './CategoryItem';
import { CategorySaveForm } from './CategorySaveForm';

interface Props {
  open: boolean;
  onClose: () => void;
  type: AccountBookCategoryType;
  selectCategoryId: string;
  onCategorySelect: (category: AccountBookCategory) => void;
}

const styles = stylex.create({
  // wds BottomSheet 본문은 좌우 여백이 없다 — 헤더(2rem)보다 살짝 안쪽으로 맞춘다
  categoryList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '0.4rem',
    paddingInline: '1.2rem',
  },
  footer: {
    marginTop: '1.6rem',
    paddingInline: '2rem',
  },
});

/**
 * 가계부 카테고리 선택 시트 — 4열 그리드, 아래 "+ 카테고리 추가" 로 작성 폼을 연다
 * @component
 */
export const AmountCategorySheet = ({ open, onClose, type, selectCategoryId, onCategorySelect }: Props) => {
  const { accountBookCategories, saveAccountBookCategory, saveLoading } = useAccountBookCategories();
  const [isOpenSaveForm, toggleOpenSaveForm] = useToggle(false);
  const onOpenSaveForm = () => toggleOpenSaveForm(true);
  const onCloseSaveForm = () => toggleOpenSaveForm(false);

  const categories = accountBookCategories.filter((a) => a.type === type);
  const typeMsg = type === 'INCOME' ? '수입' : '지출';

  return (
    <>
      <BottomSheet title={`${typeMsg} 카테고리`} open={open} onClose={onClose}>
        <section aria-label={`${typeMsg} 카테고리 목록`} {...stylex.props(styles.categoryList)}>
          {categories.map((c) => (
            <CategoryItem
              key={c.id}
              accountBookCategory={c}
              isActive={c.id === selectCategoryId}
              onSelect={onCategorySelect}
            />
          ))}
        </section>
        <div {...stylex.props(styles.footer)}>
          <Button size='large' fill startIcon={<IconPlus size={18} />} onClick={onOpenSaveForm}>
            {typeMsg} 카테고리 추가
          </Button>
        </div>
      </BottomSheet>
      {isOpenSaveForm && (
        <CategorySaveForm
          type={type}
          isLoading={saveLoading}
          saveAccountBookCategory={saveAccountBookCategory}
          onClose={onCloseSaveForm}
        />
      )}
    </>
  );
};
