# DrawerForm 抽屉表单

> 抽屉表单

- 默认「确定」按钮先调用 `onOk`。配置了 `onSubmit`、`formProps.onFinish` 或 `formProps.onFinishFailed` 时，按钮随后触发表单提交。校验成功后，先执行 `formProps.onFinish`，成功后再执行 `onSubmit`。提交回调失败时可通过 `onSubmitError` 处理，字段校验失败仍由 Ant Design 和 `formProps.onFinishFailed` 处理。
- `formValues` 会合并到现有字段。复用外部 `form` 切换记录且希望清除旧字段时，先调用 `form.resetFields()`，再传入新记录。`initialValues` 提供重置后的默认值。
- `DrawerForm.show()` 中，右上角关闭、遮罩和 Esc 使用 `onClose`，底部取消使用 `onCancel`。回调可以是同步或异步的。返回 `false` 或抛错时抽屉保持打开，返回 `void` 或省略回调时正常关闭。`afterOpenChange(false)` 在退出动画完成后触发。

<code src="./demo/base.tsx"></code>
<code src="./demo/show.tsx"></code>
<API id="DrawerForm"></API>
