import type { FormInstance } from 'antd';

export type ModalFormValues<Values> = Parameters<
  FormInstance<Values>['setFieldsValue']
>[0];

export type ModalFormSubmit<Values> = (values: Values) => Promise<unknown> | void;
