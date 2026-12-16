# SearchToolbar 搜索工具栏

> `size="default"` 使用默认尺寸，`size="small"` 缩小内边距、表单项间距和控件，`size="large"` 放大这三项。未设置 `size` 时继承 `ConfigProvider` 的 `componentSize`。
>
> 用 `style={{ padding: 0 }}` 可以移除工具栏的内边距，并与任意尺寸搭配。

> 非 `inline` 模式按工具栏的内容宽度（不含内边距）匹配 Ant Design 主题断点，而不是按窗口宽度。默认 `xs`、`sm`、`md`、`lg` 及以上分别为 1、2、3、4 列，操作区占一列。单列时操作区另起一行。
>
> 可用 `xs` 到 `xxl` 覆盖对应断点的栅格跨度。显式传入 `span` 时，未匹配到已配置断点就回退到 `span`；只传 `span` 可保持固定列宽。

## 尺寸与响应式布局

<code src="./demo/base.tsx"></code>

## 内联即时搜索

`inline` 模式下条件自动换行，展示全部字段。`showSearch`、`showReset` 可分别控制按钮显隐，两种布局均支持自定义按钮文字。

开启 `triggerSearchOnValuesChange` 后，用户修改条件会直接触发 `onSearch`（不等待校验）；适用于无需提交校验的筛选条件。远程搜索可在业务回调中按需防抖。

<code src="./demo/inline.tsx"></code>

## 受控展开与表单校验

通过 `expand` 和 `afterExpandChange` 控制展开状态，也可用 `defaultExpand` 设置非受控初始状态。`afterExpandChange` 在点击展开/收起时返回目标状态。

查询按钮及回车提交通过 Form 校验后调用 `onSearch`。收起字段仍保留值并参与校验；单列布局至少保留一个搜索条件。

重置恢复 `initialValues`，并将恢复后的值传给 `onSearchParamsChange`，随后调用 `onReset`；开启即时搜索时也会触发一次 `onSearch`。外部调用 `form.setFieldsValue` 遵循 Ant Design 行为，不触发用户输入回调。

<code src="./demo/controlled.tsx"></code>

<API id="SearchToolbar"></API>
