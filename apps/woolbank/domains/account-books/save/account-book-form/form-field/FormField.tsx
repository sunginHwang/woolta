import * as stylex from '@stylexjs/stylex';
import { Text } from '@wds';
import type { ReactNode } from 'react';

interface Props {
  title: string;
  onClick?: () => void;
  children?: ReactNode;
}

const styles = stylex.create({
  formLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: '5.2rem',
  },
  label: {
    width: '16rem',
    flexShrink: 0,
  },
  info: {
    width: '100%',
    minWidth: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  item: {
    flex: 1,
    minWidth: 0,
  },
});

/**
 * 작성 폼의 한 줄 — 왼쪽 라벨(textSecondary) + 오른쪽 입력/값 영역
 * @component
 */
export const FormField = ({ title, onClick, children }: Props) => {
  return (
    <div {...stylex.props(styles.formLabel)} onClick={onClick}>
      <Text variant='body3' color='textSecondary' xstyle={styles.label}>
        {title}
      </Text>
      <div {...stylex.props(styles.info)}>
        <div {...stylex.props(styles.item)}>{children}</div>
      </div>
    </div>
  );
};
