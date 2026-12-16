import {
  Button,
  Drawer,
  DrawerProps,
  FormInstance,
  FormProps,
  Space,
} from 'antd';
import React, { useRef, useState, type SyntheticEvent } from 'react';
import DrawerInnerForm, { DrawerInnerFormHandle } from './drawer-inner-form';
import type { DrawerFormSubmit, DrawerFormValues } from './types';

export type DrawerFormProps<Values = any> = {
  /**
   * @description 触发标签
   * @default
   */
  trigger?: React.ReactNode | React.ReactElement;
  /**
   * @description 取消按钮文本
   * @default 取消
   */
  cancelText?: string;
  /**
   * @description 确定按钮文本
   * @default 确定
   */
  okText?: string;
  footer?: React.ReactNode;
  /**
   * @description 触发标签点击
   * @default
   */
  onTriggerClick?: () => void;
  onOk?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onCancel?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /**
   * @description 提交回调
   * @default
   */
  onSubmit?: DrawerFormSubmit<Values>;
  /** 表单校验通过后，提交回调抛错或拒绝时触发。 */
  onSubmitError?: (error: unknown) => void;
  form?: FormInstance<Values>;
  /** 通过 setFieldsValue 合并到表单的部分字段值。 */
  formValues?: DrawerFormValues<Values>;
  formProps?: Omit<FormProps<Values>, 'form' | 'children'>;
} & DrawerProps;

export const DrawerForm = <Values = any,>({
  trigger,
  cancelText = '取消',
  okText = '确定',
  footer,
  onTriggerClick,
  onOk,
  onCancel,
  onSubmit,
  onSubmitError,
  form,
  formValues,
  formProps,
  ...rest
}: DrawerFormProps<Values>) => {
  const formRef = useRef<DrawerInnerFormHandle>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (submitting) return;
    onOk?.(e);
    if (onSubmit || formProps?.onFinish || formProps?.onFinishFailed) {
      formRef.current?.submit();
    }
  };

  const handleCancel = (e: React.MouseEvent<HTMLButtonElement>) => {
    onCancel?.(e);
  };

  const footerEl = (
    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
      <Space>
        <Button onClick={handleCancel}>{cancelText}</Button>
        <Button type="primary" loading={submitting} onClick={handleSubmit}>
          {okText}
        </Button>
      </Space>
    </div>
  );
  return (
    <>
      {trigger &&
        React.isValidElement<{ onClick?: (e?: SyntheticEvent) => void }>(
          trigger,
        ) &&
        React.cloneElement(trigger, {
          ...trigger.props,
          onClick: (e?: SyntheticEvent) => {
            trigger.props.onClick?.(e);
            onTriggerClick?.();
          },
        })}
      <Drawer {...rest} footer={footer === undefined ? footerEl : footer}>
        <DrawerInnerForm<Values>
          ref={formRef}
          {...formProps}
          form={form}
          onSubmit={onSubmit}
          onSubmitError={onSubmitError}
          onSubmittingChange={setSubmitting}
          formValues={formValues}
        >
          {rest.children}
        </DrawerInnerForm>
      </Drawer>
    </>
  );
};
