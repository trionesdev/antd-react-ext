import type { FormInstance } from 'antd';

export type DrawerFormValues<Values> = Parameters<
  FormInstance<Values>['setFieldsValue']
>[0];

export type DrawerFormSubmit<Values> = (
  values: Values,
  form?: FormInstance<Values>,
) => Promise<unknown> | void;
