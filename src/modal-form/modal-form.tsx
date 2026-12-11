import { FormInstance, FormProps, Modal, ModalProps } from 'antd';
import React, { useRef, useState, type SyntheticEvent } from 'react';
import ModalInnerForm, { ModalInnerFormHandle } from './modal-inner-form';
import type { ModalFormSubmit, ModalFormValues } from './types';

export type ModalFormProps<Values = any> = {
  /**
   * @description 触发标签
   * @default
   */
  trigger?: React.ReactNode | React.ReactElement;
  /**
   * @description 触发标签点击
   * @default
   */
  onTriggerClick?: () => void;
  /** 表单通过校验后的提交回调。 */
  onSubmit?: ModalFormSubmit<Values>;
  /** 表单校验通过后，提交回调抛错或拒绝时触发。 */
  onSubmitError?: (error: unknown) => void;
  form?: FormInstance<Values>;
  /** 通过 setFieldsValue 合并到表单的部分字段值。 */
  formValues?: ModalFormValues<Values>;
  formProps?: Omit<FormProps<Values>, 'form'>;
} & ModalProps;

export const ModalForm = <Values = any,>({
  trigger,
  onTriggerClick,
  onSubmit,
  onSubmitError,
  form,
  formValues,
  formProps,
  ...rest
}: ModalFormProps<Values>) => {
  const formRef = useRef<ModalInnerFormHandle>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit: NonNullable<ModalProps['onOk']> = (event) => {
    if (submitting) return;
    rest.onOk?.(event);
    if (onSubmit || formProps?.onFinish || formProps?.onFinishFailed) {
      formRef.current?.submit();
    }
  };

  return (
    <>
      {trigger &&
        React.isValidElement<{ onClick?: (e?: SyntheticEvent) => void }>(
          trigger,
        ) &&
        React.cloneElement(trigger, {
          onClick: (e?: SyntheticEvent) => {
            trigger.props.onClick?.(e);
            onTriggerClick?.();
          },
        })}
      <Modal
        {...rest}
        onOk={handleSubmit}
        okButtonProps={
          submitting ? { ...rest.okButtonProps, loading: true } : rest.okButtonProps
        }
      >
        <ModalInnerForm<Values>
          ref={formRef}
          {...formProps}
          form={form}
          onSubmit={onSubmit}
          onSubmitError={onSubmitError}
          onSubmittingChange={setSubmitting}
          formValues={formValues}
        >
          {rest.children}
        </ModalInnerForm>
      </Modal>
    </>
  );
};
