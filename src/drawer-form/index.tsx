import { DrawerProps } from 'antd';
import React from 'react';
import ReactDOM from 'react-dom/client';
import {
  DrawerFormProps,
  DrawerForm as InternalDrawerForm,
} from './drawer-form';

type DrawerCloseEvent = Parameters<NonNullable<DrawerProps['onClose']>>[0];
type CloseResult = boolean | void | Promise<unknown>;

type DrawerFormShowProps<Values> = Omit<
  DrawerFormProps<Values>,
  'open' | 'onClose' | 'onCancel'
> & {
  /** 返回 false 或拒绝 Promise 时保留抽屉。 */
  onClose?: (e: DrawerCloseEvent) => CloseResult;
  /** 返回 false 或拒绝 Promise 时保留抽屉。 */
  onCancel?: (e: React.MouseEvent<HTMLButtonElement>) => CloseResult;
};

const show = <Values = any,>(options?: DrawerFormShowProps<Values>) => {
  const div = document.createElement('div');
  document.body.appendChild(div);
  const root = ReactDOM.createRoot(div);
  let status: 'open' | 'checking' | 'closing' | 'closed' = 'open';

  async function requestClose(callback: () => CloseResult) {
    if (status !== 'open') return;
    status = 'checking';
    try {
      if ((await callback()) === false) {
        status = 'open';
        return;
      }
    } catch (error) {
      status = 'open';
      console.error(error);
      return;
    }
    status = 'closing';
    render(false);
  }

  function handleAfterOpenChange(open: boolean) {
    if (!open && status === 'closing') {
      status = 'closed';
      // Wait until React finishes processing the drawer's motion callback.
      queueMicrotask(() => {
        root.unmount();
        div.remove();
      });
    }
    options?.afterOpenChange?.(open);
  }

  function render(open: boolean) {
    // Keep the drawer mounted through the closing motion, including early closes.
    root.render(
      <InternalDrawerForm<Values>
        {...options}
        open={open}
        destroyOnHidden={false}
        onClose={(event) => void requestClose(() => options?.onClose?.(event))}
        onCancel={(event) => void requestClose(() => options?.onCancel?.(event))}
        afterOpenChange={handleAfterOpenChange}
      />,
    );
  }

  render(true);
};
type CompoundedComponent = typeof InternalDrawerForm & {
  show: typeof show;
};

export type { DrawerFormProps };
const DrawerForm = InternalDrawerForm as CompoundedComponent;
DrawerForm.show = show;
export default DrawerForm;
