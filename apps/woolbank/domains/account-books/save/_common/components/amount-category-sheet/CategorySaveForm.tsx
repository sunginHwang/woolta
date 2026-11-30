'use client';

import { useInput } from '@common';
import * as stylex from '@stylexjs/stylex';
import { FixedBottomCTA, Header, SegmentedControl, Text, TextInput } from '@wds';
import { colorVars, zIndexConsts } from '@wds/tokens.stylex';
import { useState } from 'react';
import { useToast } from '../../../../../../hooks/useToast';
import getCategoryMsg, { type AccountBookCategoryType } from '../../../../../../utils/account-books';
import type { SaveAccountBookCategoryForm } from '../../hooks/useAccountBookCategories';
import { useAccountBookCategoryImages } from '../../hooks/useAccountBookCategoryImages';

const STATISTIC_ITEMS = [
  { value: 'ok', label: '포함' },
  { value: 'none', label: '불포함' },
];

interface Props {
  type: AccountBookCategoryType;
  isLoading: boolean;
  saveAccountBookCategory: (props: SaveAccountBookCategoryForm) => void;
  onClose: () => void;
}

const styles = stylex.create({
  categorySave: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100dvh',
    overflowY: 'auto',
    backgroundColor: colorVars['--color-bgSurface'],
    zIndex: zIndexConsts.fullDeem,
  },
  inputArea: {
    marginTop: '2.4rem',
    paddingBlock: 0,
    paddingInline: '1.6rem',
    // 하단 고정 CTA 높이만큼 비워 둔다
    paddingBottom: '9.6rem',
  },
  iconList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '0.4rem',
    marginTop: '0.8rem',
  },
  iconButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '6.4rem',
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: '0.8rem',
    backgroundColor: {
      default: 'transparent',
      ':hover': colorVars['--color-fillSubtle'],
    },
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
  },
  iconButtonActive: {
    backgroundColor: colorVars['--color-interactivePrimarySubtle'],
    boxShadow: `inset 0 0 0 1px ${colorVars['--color-interactivePrimary']}`,
  },
  iconImg: {
    width: '4rem',
    height: '4rem',
  },
});

/**
 * 카테고리 작성 폼(전체 화면) — 이름, 통계 포함 여부, 아이콘을 받아 저장한다
 * @component
 */
export const CategorySaveForm = ({ type, onClose, isLoading, saveAccountBookCategory }: Props) => {
  const [categoryName, onChangeCategoryName, onReset] = useInput('');
  const [useStatistic, setUseStatistic] = useState(STATISTIC_ITEMS[0].value);
  const { accountBookCategoryImages } = useAccountBookCategoryImages();
  const [iconId, setIconId] = useState('');
  const { onToast } = useToast();

  const typeMsg = getCategoryMsg(type);

  const onAddCategoryClick = () => {
    if (categoryName.length >= 20) {
      onToast('최대 20글자 까지 가능합니다.');
      return;
    }
    saveAccountBookCategory({
      name: categoryName,
      type,
      imageId: Number(iconId),
      useStatistic: useStatistic === 'ok',
      onSuccessCb: () => onClose(),
    });
  };

  return (
    <div role='dialog' aria-modal='true' aria-label={`${typeMsg} 카테고리 작성`} {...stylex.props(styles.categorySave)}>
      <Header.Sub title={`${typeMsg} 카테고리 작성`} onBackClick={onClose} />
      <div {...stylex.props(styles.inputArea)}>
        <TextInput
          label={`${typeMsg} 카테고리`}
          placeholder={`추가하실 ${typeMsg} 카테고리를 작성해 주세요.`}
          maxLength={20}
          showCount
          value={categoryName}
          onChange={onChangeCategoryName}
          onClear={onReset}
        />
        <Text variant='small1Regular' color='textSecondary' as='p' mb={8} mt={24}>
          통계 포함 여부
        </Text>
        <SegmentedControl
          aria-label='통계 포함 여부'
          items={STATISTIC_ITEMS}
          value={useStatistic}
          fill
          onChange={setUseStatistic}
        />
        <Text variant='small1Regular' color='textSecondary' as='p' mb={8} mt={24}>
          아이콘
        </Text>
        <section aria-label='아이콘 목록' {...stylex.props(styles.iconList)}>
          {accountBookCategoryImages.map(({ id, name, imageUrl }) => (
            <button
              key={id}
              type='button'
              aria-label={name}
              aria-pressed={iconId === id}
              onClick={() => setIconId(id)}
              {...stylex.props(styles.iconButton, iconId === id && styles.iconButtonActive)}
            >
              <img src={imageUrl} alt='' {...stylex.props(styles.iconImg)} />
            </button>
          ))}
        </section>
      </div>
      <FixedBottomCTA
        maxWidth='60rem'
        loading={isLoading}
        disabled={categoryName.length === 0 || iconId === ''}
        onClick={onAddCategoryClick}
      >
        추가하기
      </FixedBottomCTA>
    </div>
  );
};
