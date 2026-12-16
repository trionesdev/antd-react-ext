# ModalForm 模态框表单

> 模态框表单

- 默认「确定」按钮先调用 `onOk`。配置了 `onSubmit`、`formProps.onFinish` 或 `formProps.onFinishFailed` 时，按钮随后触发表单校验。校验通过后先执行 `formProps.onFinish`，再执行 `onSubmit(values)`。异步回调执行期间会防止重复提交。业务回调失败可通过 `onSubmitError` 处理。
- `ModalForm<Values>` 和 `ModalForm.show<Values>()` 支持指定表单值类型，也可以从传入的 `form` 实例推导。`formValues` 按部分字段合并。复用外部实例切换记录时，如需清除旧字段，可先调用 `form.resetFields()`，再传入新记录。
- `ModalForm.show()` 沿用 Ant Design 的取消事件。关闭按钮、遮罩、Esc 和底部取消优先调用 `onCancel`，省略时使用 `onClose`。同步或异步回调返回 `false` 或失败时保留弹窗。返回 `void` 或省略回调时，弹窗在退出动画结束后卸载。

<code src="./demo/base.tsx"></code>
<code src="./demo/show.tsx"></code>

<API id="ModalForm"></API>
