'use client';

import { mergeRefs } from '@common';
import * as stylex from '@stylexjs/stylex';
import { IconChevronRight, IconCloseCircle } from '@wds';
import { colorVars } from '@wds/tokens.stylex';
import {
  type ChangeEvent,
  forwardRef,
  type InputHTMLAttributes,
  type MouseEvent,
  useCallback,
  useRef,
  useState,
} from 'react';

interface Props
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'value' | 'type' | 'name' | 'maxLength' | 'onFocus' | 'onBlur' | 'onClick' | 'onChange' | 'readOnly'
  > {
  value?: string | number;
  type?: 'text' | 'number' | 'date' | 'range';
  name?: string;
  maxLength?: number;
  readOnly?: boolean;
  useLengthInfo?: boolean;
  disable?: boolean;
  dataType?: string;
  isShowCloseBtn?: boolean;
  enterKeyHint?: 'search' | 'enter' | 'done' | 'go' | 'next' | 'previous' | 'send';
  onClear?: (e: MouseEvent<HTMLLIElement>) => void;
  onFocusIn?: () => void;
  onFocusOut?: () => void;
  onKeyPressEnter?: () => void;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  onClick?: (e: MouseEvent<HTMLDivElement>) => void;
}

const styles = stylex.create({
  container: {
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    marginBlock: '1rem',
    marginInline: 0,
  },
  // 네이티브 input 은 UA 색(흰 배경·검정 글자)을 따로 가지므로 배경·글자색을 토큰으로 못 박는다
  input: {
    fontFamily: 'inherit',
    fontSize: '15px',
    lineHeight: '21px',
    fontWeight: 400,
    borderStyle: 'none',
    height: '4rem',
    paddingInline: 0,
    paddingRight: '2.4rem',
    backgroundColor: 'transparent',
    color: colorVars['--color-textPrimary'],
    outline: 'none',
    '::placeholder': {
      fontSize: '15px',
      lineHeight: '21px',
      fontWeight: 400,
      color: colorVars['--color-textTertiary'],
    },
    ':disabled': {
      color: colorVars['--color-textDisabled'],
    },
  },
  icon: {
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    bottom: '1.2rem',
    width: '1.6rem',
    height: '1.6rem',
    color: colorVars['--color-textTertiary'],
  },
});

/**
 * 작성 폼의 한 줄 입력(지출처 등). 포커스 중 값이 있으면 지우기, 아니면 › 를 오른쪽에 보인다.
 * @component
 */
export const FormInput = forwardRef<HTMLInputElement, Props>(
  (
    {
      value,
      name,
      type = 'text',
      maxLength = 999,
      useLengthInfo = false,
      dataType = '',
      readOnly,
      isShowCloseBtn = true,
      disable = false,
      onClear,
      onClick,
      onChange,
      onKeyPressEnter,
      onFocusIn,
      onFocusOut,
      ...rest
    },
    parentRef,
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [focus, setFocus] = useState(false);
    const { onKeyUp, ...restInputProps } = rest;

    const handleFocus = useCallback(() => {
      setFocus(true);
      onFocusIn?.();
    }, [onFocusIn]);

    const handleBlur = useCallback(() => {
      setFocus(false);
      inputRef.current?.blur();
      onFocusOut?.();
    }, [onFocusOut]);

    const handleInputClear = (e: React.MouseEvent<HTMLLIElement>) => {
      onClear?.(e);
      e.stopPropagation();
    };

    const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        handleBlur();
        onKeyPressEnter?.();
      }

      onKeyUp?.(e);
    };
    const isExistInputValue = value !== '' && isShowCloseBtn && !disable && focus;

    return (
      <div
        {...stylex.props(styles.container)}
        ref={parentRef}
        onClick={onClick}
        data-type={dataType === '' ? name : dataType}
      >
        <input
          ref={mergeRefs([inputRef, parentRef])}
          data-cy={name}
          type={type}
          name={name}
          maxLength={maxLength}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyUp={handleKeyUp}
          autoComplete='off'
          disabled={disable}
          readOnly={readOnly}
          value={value}
          onChange={onChange}
          onInput={(e) => e.preventDefault()}
          {...restInputProps}
          {...stylex.props(styles.input)}
        />
        {isExistInputValue ? (
          <i
            {...stylex.props(styles.icon)}
            onClick={handleInputClear}
            data-type={dataType === '' ? name : dataType}
            aria-hidden='true'
          >
            <IconCloseCircle size={16} />
          </i>
        ) : (
          <i {...stylex.props(styles.icon)} aria-hidden='true'>
            <IconChevronRight size={16} />
          </i>
        )}
      </div>
    );
  },
);
