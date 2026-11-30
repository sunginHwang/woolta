import * as stylex from '@stylexjs/stylex';
import { Text } from '@wds';
import { colorVars } from '@wds/tokens.stylex';
import type { AccountBookCategory } from '../../hooks/useAccountBookCategories';

interface Props {
  accountBookCategory: AccountBookCategory;
  isActive: boolean;
  onSelect: (accountBookCategory: AccountBookCategory) => void;
}

const styles = stylex.create({
  item: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.6rem',
    minHeight: '7.2rem',
    paddingBlock: '0.8rem',
    paddingInline: '0.4rem',
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: '0.8rem',
    backgroundColor: {
      default: 'transparent',
      ':hover': colorVars['--color-fillSubtle'],
    },
    cursor: 'pointer',
    fontFamily: 'inherit',
    WebkitTapHighlightColor: 'transparent',
  },
  itemActive: {
    backgroundColor: colorVars['--color-interactivePrimarySubtle'],
  },
  iconWrap: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '3.6rem',
    height: '3.6rem',
    borderRadius: '50%',
    backgroundColor: colorVars['--color-fillSubtle'],
  },
  icon: {
    width: '2.2rem',
    height: '2.2rem',
  },
});

/**
 * 카테고리 선택 그리드의 한 칸 — 아이콘 + 이름. 선택되면 primary-subtle 로 채운다
 * @component
 */
export const CategoryItem = ({ accountBookCategory, isActive, onSelect }: Props) => (
  <button
    type='button'
    aria-pressed={isActive}
    onClick={() => onSelect(accountBookCategory)}
    {...stylex.props(styles.item, isActive && styles.itemActive)}
  >
    <span {...stylex.props(styles.iconWrap)}>
      <img src={accountBookCategory.accountBookCategoryImage.imageUrl} alt='' {...stylex.props(styles.icon)} />
    </span>
    <Text variant='small1Regular' color={isActive ? 'interactivePrimaryText' : 'textSecondary'}>
      {accountBookCategory.name}
    </Text>
  </button>
);
