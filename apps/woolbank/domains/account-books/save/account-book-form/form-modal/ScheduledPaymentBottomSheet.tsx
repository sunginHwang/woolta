'use client';

import * as stylex from '@stylexjs/stylex';
import { BottomSheet, Button, SegmentedControl, TextInput } from '@wds';
import { type ChangeEvent, useEffect, useState } from 'react';
import type { ScheduledPaymentType } from '../_common/hooks/useAccountBookForm';

const TYPE_ITEMS = [
  { value: 'REPEAT', label: '반복' },
  { value: 'INSTALLMENT', label: '할부' },
];

const VALUE_INFO_MAPPER: Record<ScheduledPaymentType, { label: string; placeholder: string }> = {
  REPEAT: {
    label: '매월 지출일',
    placeholder: '매 월 지출되는 일자를 입력해주세요.',
  },
  INSTALLMENT: {
    label: '매월 할부 지출일',
    placeholder: '매 월 지출되는 할부 일자를 입력해주세요.',
  },
};

interface Props {
  is_open?: boolean;
  scheduledPaymentDay?: number;
  scheduledPaymentType?: ScheduledPaymentType;
  installmentMonth?: number;
  setSaveScheduledPayments?: (props: {
    scheduledPaymentDay: number;
    scheduledPaymentType: ScheduledPaymentType;
    installmentMonth?: number;
  }) => void;
  onCloseModal?: () => void;
}

const styles = stylex.create({
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
    // wds BottomSheet 본문은 좌우 여백이 없다 — 헤더와 같은 2rem 으로 맞춘다
    paddingInline: '2rem',
  },
  inputGroup: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.6rem',
  },
});

/**
 * 반복/할부 설정 시트 — 매월 지출일(1~31)과 할부 개월 수를 받는다.
 * @component
 */
export const ScheduledPaymentBottomSheet = ({
  is_open = false,
  scheduledPaymentDay,
  scheduledPaymentType,
  installmentMonth,
  setSaveScheduledPayments,
  onCloseModal,
}: Props) => {
  const [scheduledPaymentsTypeState, setScheduledPaymentsTypeState] = useState<ScheduledPaymentType>('REPEAT');
  const [schedulePaymentValueState, setSchedulePaymentValue] = useState<'' | number>('');
  const [installmentMonthState, setInstallmentMonthState] = useState<'' | number>('');

  useEffect(() => {
    if (scheduledPaymentDay) {
      setSchedulePaymentValue(scheduledPaymentDay);
    }
  }, [scheduledPaymentDay]);

  useEffect(() => {
    if (scheduledPaymentType) {
      setScheduledPaymentsTypeState(scheduledPaymentType);
    }
  }, [scheduledPaymentType]);

  useEffect(() => {
    if (installmentMonth) {
      setInstallmentMonthState(installmentMonth);
    }
  }, [installmentMonth]);

  const toNumberOrEmpty = (value: string): '' | number => {
    if (value === '') {
      return '';
    }
    const number = Number(value);

    return Number.isNaN(number) ? '' : number;
  };

  const handleSchedulePaymentValueChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSchedulePaymentValue(toNumberOrEmpty(e.target.value));
  };

  const handleInstallmentMonthChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInstallmentMonthState(toNumberOrEmpty(e.target.value));
  };

  const handleTypeChange = (value: string) => {
    setSchedulePaymentValue('');
    setInstallmentMonthState('');
    setScheduledPaymentsTypeState(value as ScheduledPaymentType);
  };

  const { placeholder, label } = VALUE_INFO_MAPPER[scheduledPaymentsTypeState];
  const isValidInstallment =
    scheduledPaymentsTypeState === 'INSTALLMENT' &&
    !!schedulePaymentValueState &&
    schedulePaymentValueState > 0 &&
    !!installmentMonthState &&
    installmentMonthState > 0 &&
    installmentMonthState <= 31;
  const isValidRepeat =
    scheduledPaymentsTypeState === 'REPEAT' &&
    !!schedulePaymentValueState &&
    schedulePaymentValueState > 0 &&
    schedulePaymentValueState <= 31;
  const isEnableFormStatus = isValidInstallment || isValidRepeat;

  const handleSaveClick = () => {
    if (schedulePaymentValueState && isEnableFormStatus) {
      setSaveScheduledPayments?.({
        scheduledPaymentDay: schedulePaymentValueState,
        scheduledPaymentType: scheduledPaymentsTypeState,
        installmentMonth: Number(installmentMonthState),
      });
    }
  };

  return (
    <BottomSheet open={is_open} onClose={() => onCloseModal?.()} title='반복/할부'>
      <div {...stylex.props(styles.content)}>
        <SegmentedControl
          aria-label='반복/할부 종류'
          items={TYPE_ITEMS}
          value={scheduledPaymentsTypeState}
          fill
          onChange={handleTypeChange}
        />
        <div {...stylex.props(styles.inputGroup)}>
          <TextInput
            type='number'
            label={label}
            placeholder={placeholder}
            suffix='일'
            clearable={false}
            value={schedulePaymentValueState}
            onChange={handleSchedulePaymentValueChange}
          />
          {scheduledPaymentsTypeState === 'INSTALLMENT' && (
            <TextInput
              type='number'
              label='할부 개월 수'
              placeholder='할부 개월 수를 입력해주세요.'
              suffix='개월'
              clearable={false}
              value={installmentMonthState}
              onChange={handleInstallmentMonthChange}
            />
          )}
        </div>
        <Button size='large' fill disabled={!isEnableFormStatus} onClick={handleSaveClick}>
          저장
        </Button>
      </div>
    </BottomSheet>
  );
};
