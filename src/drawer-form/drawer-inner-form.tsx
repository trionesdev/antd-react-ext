import { Form, FormProps } from 'antd';
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import type { DrawerFormSubmit, DrawerFormValues } from './types';

export interface DrawerInnerFormHandle {
  submit: () => void;
}

export type DrawerInnerFormProps<Values = any> = {
  children?: React.ReactNode;
  formValues?: DrawerFormValues<Values>;
  onSubmit?: DrawerFormSubmit<Values>;
  onSubmitError?: (error: unknown) => void;
  onSubmittingChange?: (submitting: boolean) => void;
} & Omit<FormProps<Values>, 'children'>;

type DrawerInnerFormComponent = <Values = any>(
  props: DrawerInnerFormProps<Values> &
    React.RefAttributes<DrawerInnerFormHandle>,
) => React.ReactElement;

export const DrawerInnerForm: DrawerInnerFormComponent = forwardRef(
  function DrawerInnerForm<Values>(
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
    }: DrawerInnerFormProps<Values>,
    componentRef: React.ForwardedRef<DrawerInnerFormHandle>,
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
        await onSubmit?.(values, form);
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
) as DrawerInnerFormComponent;

export default DrawerInnerForm;
