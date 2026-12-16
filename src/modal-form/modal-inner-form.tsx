import { Form, FormProps } from 'antd';
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import type { ModalFormSubmit, ModalFormValues } from './types';

export interface ModalInnerFormHandle {
  submit: () => void;
  resetFields: (fields?: any[]) => void;
}

type ModalInnerFormProps<Values = any> = {
  children: React.ReactNode;
  formValues?: ModalFormValues<Values>;
  onSubmit?: ModalFormSubmit<Values>;
  onSubmitError?: (error: unknown) => void;
  onSubmittingChange?: (submitting: boolean) => void;
} & Omit<FormProps<Values>, 'children'>;

type ModalInnerFormComponent = <Values = any>(
  props: ModalInnerFormProps<Values> & React.RefAttributes<ModalInnerFormHandle>,
) => React.ReactElement;

export const ModalInnerForm: ModalInnerFormComponent = forwardRef(
  function ModalInnerForm<Values>(
    {
      children,
      form: externalForm,
      formValues,
      onFinish,
      onSubmitCapture,
      onSubmit,
      onSubmitError,
      onSubmittingChange,
      ...rest
    }: ModalInnerFormProps<Values>,
    componentRef: React.ForwardedRef<ModalInnerFormHandle>,
  ) {
    const [form] = Form.useForm<Values>(externalForm);
    const [binding, setBinding] = useState({ form, key: 0 });
    const submitting = useRef(false);

    // The underlying Ant Design form binds its instance on mount.
    if (binding.form !== form) {
      setBinding({ form, key: binding.key + 1 });
    }

    useImperativeHandle(
      componentRef,
      () => ({
        submit: () => {
          if (!submitting.current) form.submit();
        },
        resetFields: (fields) => form.resetFields(fields),
      }),
      [form],
    );

    useEffect(() => {
      if (formValues) form.setFieldsValue(formValues);
    }, [form, formValues]);

    const handleFinish = async (values: Values) => {
      if (submitting.current) return;
      submitting.current = true;
      onSubmittingChange?.(true);
      try {
        await onFinish?.(values);
        await onSubmit?.(values);
      } catch (error) {
        if (onSubmitError) {
          onSubmitError(error);
        } else {
          console.error(error);
        }
      } finally {
        submitting.current = false;
        onSubmittingChange?.(false);
      }
    };

    return (
      <Form<Values>
        key={binding.key}
        {...rest}
        form={form}
        onFinish={handleFinish}
        onSubmitCapture={(event) => {
          if (submitting.current) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          onSubmitCapture?.(event);
        }}
      >
        {children}
      </Form>
    );
  },
) as ModalInnerFormComponent;

export default ModalInnerForm;
