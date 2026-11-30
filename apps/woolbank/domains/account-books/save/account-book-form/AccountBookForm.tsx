'use client';

import { delay } from '@common';
import * as stylex from '@stylexjs/stylex';
import {
  FixedBottomCTA,
  IconCalendar,
  IconChevronRight,
  IconSwap,
  SegmentedControl,
  Text,
  Textarea,
  Toggle,
} from '@wds';
import { colorVars } from '@wds/tokens.stylex';
import { type KeyboardEvent, type MouseEvent, useEffect, useRef, useState } from 'react';
import { useConfirm } from '../../../../components/Confirm/ConfirmContext';
import { useUserInfo } from '../../../../hooks/queries/useUserInfo';
import { useToast } from '../../../../hooks/useToast';
import getCategoryMsg from '../../../../utils/account-books';
import { useAccountBookSaveRouterProps } from '../_common/hooks/useAccountBookSaveRouterProps';
import {
  type AccountBookSaveForm,
  type ScheduledPaymentType,
  useAccountBookForm,
} from './_common/hooks/useAccountBookForm';
import { FormField } from './form-field/FormField';
import { FormInput } from './form-field/FormInput';
import { FormModal } from './form-modal/FormModal';

const TYPE_ITEMS = [
  { value: 'INCOME', label: '수입' },
  { value: 'EXPENDITURE', label: '지출' },
];

const SCHEDULED_PAYMENT_LABEL_MAPPER: Record<ScheduledPaymentType, string> = { REPEAT: '매월', INSTALLMENT: '할부' };

interface Props {
  accountBookForm?: AccountBookSaveForm;
  submitForm: (accountForm: AccountBookSaveForm) => void;
  removeAccountBookForm: (id: string) => void;
}

const styles = stylex.create({
  form: {
    marginTop: '3rem',
    paddingBlock: 0,
    paddingInline: '1.6rem',
    // 하단 고정 CTA(FIXED_BOTTOM_CTA_HEIGHT = 9.6rem) 에 가려지지 않게
    paddingBottom: '9.6rem',
  },
  contentWrapper: {
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
    gap: '1rem',
  },
  dateButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.4rem',
    paddingBlock: '0.4rem',
    paddingInline: '0.8rem',
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: '0.8rem',
    backgroundColor: 'transparent',
    color: colorVars['--color-textTertiary'],
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  formSection: {
    marginTop: '4rem',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  toggleWrapper: {
    marginBottom: '2rem',
  },
  amountButton: {
    marginBlock: '3rem',
    marginInline: 0,
    paddingBlock: 0,
    paddingInline: 0,
    borderWidth: 0,
    borderStyle: 'none',
    backgroundColor: 'transparent',
    fontFamily: 'inherit',
    fontSize: '4rem',
    lineHeight: '4.8rem',
    fontWeight: 700,
    letterSpacing: '-0.02em',
    fontVariantNumeric: 'tabular-nums',
    color: colorVars['--color-textPrimary'],
    cursor: 'pointer',
  },
  amountEmpty: {
    color: colorVars['--color-textDisabled'],
  },
  memo: {
    marginTop: '0.4rem',
  },
  formContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBlock: '1.6rem',
    paddingInline: 0,
    color: colorVars['--color-textTertiary'],
  },
  swapIcon: {
    display: 'inline-flex',
    color: colorVars['--color-textTertiary'],
  },
});

/**
 * 가계부 작성/수정 폼 — 금액·날짜·지출처·카테고리·예산 제외·반복/할부·메모.
 * 색은 모두 wds 시맨틱 토큰이라 다크 테마에서도 그대로 따라간다.
 * @component
 */
export const AccountBookForm = ({ accountBookForm, submitForm, removeAccountBookForm }: Props) => {
  const {
    formData,
    isActiveSubmit,
    onChange,
    setAmount,
    setType,
    validateForm,
    setAccountBookCategoryType,
    setRegisterDateTime,
    setScheduledPayment,
    toggleDisabledBudget,
    onClear,
  } = useAccountBookForm(accountBookForm);
  const { openConfirm } = useConfirm();
  const { onToast } = useToast();
  const { isShareUser } = useUserInfo();
  const { is_insert_mode: isInsertMode } = useAccountBookSaveRouterProps();
  const [openModalName, setModalName] = useState('');
  const title_ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isInsertMode) {
      setModalName('amount');
    }
  }, [isInsertMode]);

  const handleClearClick = (e: MouseEvent<HTMLLIElement>) => {
    const type = e.currentTarget.dataset.type || '';
    onClear(type as keyof AccountBookSaveForm);
  };

  const handleSubmitClick = () => {
    const { isValid, message } = validateForm();

    if (!formData) {
      return;
    }

    if (!isValid) {
      onToast(message);
      return;
    }

    submitForm(formData);
  };

  const handleAmountClick = (amount: number) => {
    setAmount(amount);
    if (isInsertMode && formData.title === '') {
      title_ref.current?.focus();
    }
  };

  const handleTitleKeyDownEnter = async (e: KeyboardEvent<HTMLInputElement>) => {
    const isKeyboardEnter = e.key === 'Enter';
    const isAvailOpenModal = isInsertMode && formData.category.name === '';

    if (isKeyboardEnter && isAvailOpenModal) {
      title_ref.current?.blur();
      await delay(400);
      setModalName('category');
    }
  };

  const handleRemoveClick = async () => {
    if (!accountBookForm?.id) {
      return;
    }

    const isConfirm = await openConfirm({ message: '정말 삭제 하시겠습니까?' });

    if (isConfirm) {
      removeAccountBookForm(String(accountBookForm.id));
    }
  };

  const handleTypeChange = (value: string) => {
    const item = TYPE_ITEMS.find((candidate) => candidate.value === value) ?? TYPE_ITEMS[1];
    // 폼 훅은 예전 ToggleTab 항목 모양({ type, name })을 받는다
    setType({ type: item.value, name: item.label });
  };

  const openFormBottomSheet = (type: 'registerDateTime' | 'amount' | 'category' | 'scheduled') => () => {
    setModalName(type);
  };

  const closeModal = () => {
    setModalName('');
  };

  const typeMsg = getCategoryMsg(formData.type);
  const isUpdateForm = !accountBookForm?.id;
  const hasAmount = formData.amount > 0;

  return (
    <>
      <main {...stylex.props(styles.form)}>
        <div {...stylex.props(styles.content)}>
          <div {...stylex.props(styles.toggleWrapper)}>
            <SegmentedControl
              aria-label='수입/지출'
              items={TYPE_ITEMS}
              value={formData.type}
              size='small'
              onChange={handleTypeChange}
            />
          </div>
          <button type='button' onClick={openFormBottomSheet('registerDateTime')} {...stylex.props(styles.dateButton)}>
            <Text variant='body3' color='textSecondary'>
              {formData.registerDateTime.format('YYYY-MM-DD')}
            </Text>
            <IconCalendar size={14} />
          </button>
          <button
            type='button'
            aria-label='금액 입력'
            onClick={openFormBottomSheet('amount')}
            {...stylex.props(styles.amountButton, !hasAmount && styles.amountEmpty)}
          >
            {`${formData.amount.toLocaleString('ko-KR')}원`}
          </button>
        </div>
        <div {...stylex.props(styles.formSection)}>
          <FormField title={`${typeMsg}처`}>
            <FormInput
              ref={title_ref}
              name='title'
              disable={isShareUser}
              placeholder={`${typeMsg}처를 선택해 주세요.`}
              maxLength={20}
              value={formData.title}
              onChange={onChange}
              onClear={handleClearClick}
              onKeyDown={handleTitleKeyDownEnter}
              enterKeyHint='done'
            />
          </FormField>
          <FormField title='카테고리' onClick={openFormBottomSheet('category')}>
            <div {...stylex.props(styles.formContent)}>
              <Text variant='body1' color={formData.category.name ? 'textPrimary' : 'textTertiary'}>
                {formData.category.name || '카테고리를 선택해 주세요.'}
              </Text>
              <IconChevronRight size={16} />
            </div>
          </FormField>
          <FormField title='예산에서 제외'>
            <div {...stylex.props(styles.contentWrapper)}>
              <Toggle
                aria-label='예산에서 제외'
                checked={!!formData.isDisabledBudget}
                onChange={toggleDisabledBudget}
              />
            </div>
          </FormField>
          <FormField
            title={
              formData.scheduledPaymentType
                ? SCHEDULED_PAYMENT_LABEL_MAPPER[formData.scheduledPaymentType]
                : '반복/할부'
            }
            onClick={isInsertMode ? openFormBottomSheet('scheduled') : undefined}
          >
            <div {...stylex.props(styles.contentWrapper)}>
              {formData.scheduledPaymentDay && (
                <Text variant='body3' color='interactivePrimaryText'>
                  {formData.scheduledPaymentType === 'REPEAT' && `${formData.scheduledPaymentDay}일`}
                  {formData.scheduledPaymentType === 'INSTALLMENT' &&
                    `매월${formData.installmentMonth}일 (1/${formData.scheduledPaymentDay})`}
                </Text>
              )}
              {isInsertMode && (
                <span {...stylex.props(styles.swapIcon)}>
                  <IconSwap size={16} />
                </span>
              )}
            </div>
          </FormField>
          <FormField title='메모' />
          <Textarea
            name='memo'
            aria-label='메모'
            placeholder='메모를 남겨 보세요.'
            value={formData.memo}
            maxLength={100}
            showCount
            minRows={4}
            maxRows={8}
            disabled={isShareUser}
            onChange={onChange}
            xstyle={styles.memo}
          />
        </div>
      </main>
      {!isShareUser && (
        <FixedBottomCTA
          maxWidth='60rem'
          disabled={!isActiveSubmit}
          onClick={handleSubmitClick}
          secondaryLabel={isUpdateForm ? undefined : '삭제'}
          onSecondaryClick={isUpdateForm ? undefined : handleRemoveClick}
        >
          {isUpdateForm ? '작성하기' : '수정하기'}
        </FixedBottomCTA>
      )}
      <FormModal
        openModalName={openModalName}
        formData={formData}
        onCloseModal={closeModal}
        onInputAmount={setAmount}
        onChangeAmount={handleAmountClick}
        onChangeCategory={setAccountBookCategoryType}
        onChangeDateTime={setRegisterDateTime}
        onChangeScheduledPayment={setScheduledPayment}
      />
    </>
  );
};
