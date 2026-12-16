import { ModalProps } from 'antd';
import React, { type SyntheticEvent } from 'react';
import ReactDOM from 'react-dom/client';
import { ModalForm as InternalModalForm, ModalFormProps } from './modal-form';

type ModalCancelEvent = Parameters<NonNullable<ModalProps['onCancel']>>[0];
type CloseResult = boolean | void | Promise<unknown>;

type ModalFormShowProps<Values> = Omit<
  ModalFormProps<Values>,
  'open' | 'onCancel'
> & {
  /** 未提供 onCancel 时使用。返回 false 或拒绝 Promise 时保留弹窗。 */
  onClose?: (e: SyntheticEvent) => CloseResult;
  /** 返回 false 或拒绝 Promise 时保留弹窗。 */
  onCancel?: (e: ModalCancelEvent) => CloseResult;
};

const show = <Values = any,>(options?: ModalFormShowProps<Values>) => {
  const { onClose, onCancel, afterOpenChange, ...modalProps } = options ?? {};
  const div = document.createElement('div');
  document.body.appendChild(div);
  const root = ReactDOM.createRoot(div);
  let status: 'open' | 'checking' | 'closing' | 'closed' = 'open';

  async function requestClose(event: ModalCancelEvent) {
    if (status !== 'open') return;
    status = 'checking';
    try {
      const callback = onCancel ?? onClose;
      if ((await callback?.(event)) === false) {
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
      // Let React finish processing the modal's motion callback before unmounting.
      queueMicrotask(() => {
        root.unmount();
        div.remove();
      });
    }
    afterOpenChange?.(open);
  }

  function render(open: boolean) {
    root.render(
      <InternalModalForm<Values>
        {...modalProps}
        open={open}
        destroyOnHidden={false}
        onCancel={requestClose}
        afterOpenChange={handleAfterOpenChange}
      />,
    );
  }

  render(true);
};

type CompoundedComponent = typeof InternalModalForm & {
  show: typeof show;
};

export type { ModalFormProps };
const ModalForm = InternalModalForm as CompoundedComponent;
ModalForm.show = show;
export default ModalForm;
