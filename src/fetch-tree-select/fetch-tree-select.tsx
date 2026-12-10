import { SessionStorageUtils } from '@trionesdev/antd-react-ext';
import { concat, debounce, isEmpty } from 'lodash-es';
import React, { FC, memo, useCallback, useEffect, useMemo, useState } from 'react';
import ExtTreeSelect, { ExtTreeSelectProps } from '../ext-tree-select';

export type FetchTreeSelectProps = {
  /** 远程选项为空时用于展示的初始选项。 */
  initialOptions?: any[];
  /** 始终显示的固定选项。 */
  fixedOptions?: any[];
  /**
   * 是否在下拉打开时发起自动请求。关闭时，组件初始化后自动请求。
   * @default false
   */
  fetchOnOpen?: boolean;
  /**
   * 启用 fetchOnOpen 后，是否允许在下拉打开时请求选项。
   * @default true
   */
  fetchEnabled?: boolean;
  /**
   * 启用 fetchOnOpen 后，是否每次打开下拉都请求选项。
   * @default false
   */
  refetchOnOpen?: boolean;
  /** 接收可选搜索词并返回树形选项的异步函数。 */
  fetchOptions?: (searchValue?: string) => Promise<any>;
  cacheKey?: string;
  /**
   * 缓存有效期，单位为秒。
   * @default 0
   */
  cacheTtlSeconds?: number;
  /** @deprecated 请使用 initialOptions。 */
  initialValueOptions?: FetchTreeSelectProps['initialOptions'];
  /** @deprecated 请使用 fetchOnOpen。 */
  dropdownFetch?: FetchTreeSelectProps['fetchOnOpen'];
  /** @deprecated 请使用 fetchEnabled。 */
  fetchEnable?: FetchTreeSelectProps['fetchEnabled'];
  /** @deprecated 请使用 refetchOnOpen。 */
  fetchAlways?: FetchTreeSelectProps['refetchOnOpen'];
  /** @deprecated 请使用 fetchOptions。 */
  fetchRequest?: FetchTreeSelectProps['fetchOptions'];
  /** @deprecated 请使用 cacheTtlSeconds。 */
  cacheExpire?: FetchTreeSelectProps['cacheTtlSeconds'];
} & Omit<ExtTreeSelectProps, 'treeData'>;

export const FetchTreeSelect: FC<FetchTreeSelectProps> = memo(
  ({
    initialValueOptions,
    dropdownFetch = false,
    fetchEnable = true,
    fetchAlways = false,
    fetchRequest,
    cacheExpire = 0,
    initialOptions = initialValueOptions,
    fixedOptions,
    fetchOnOpen = dropdownFetch,
    fetchEnabled = fetchEnable,
    refetchOnOpen = fetchAlways,
    fetchOptions = fetchRequest,
    cacheKey,
    cacheTtlSeconds = cacheExpire,
    ...props
  }) => {
    const [fetched, setFetched] = useState(false);
    const [fetchedOptions, setFetchedOptions] = useState([]);

    const options = useMemo(() => {
      if (isEmpty(fetchedOptions)) {
        return concat([], fixedOptions || [], initialOptions || []);
      } else {
        return concat([], fixedOptions || [], fetchedOptions || []);
      }
    }, [fixedOptions, initialOptions, fetchedOptions]);

    const handleQuery = useCallback(
      (searchValue?: string) => {
        const request = fetchOptions
          ? fetchOptions(searchValue)
          : Promise.resolve([]);
        const data = SessionStorageUtils.getExpireItem(cacheKey, true);
        if (!isEmpty(data) && cacheTtlSeconds) {
          setFetchedOptions(data || []);
          setFetched(true);
          return;
        }
        request
          .then((data) => {
            setFetchedOptions(data || []);
            SessionStorageUtils.setExpireItem(cacheKey, data, cacheTtlSeconds);
          })
          .finally(() => {
            setFetched(true);
          });
      },
      [fetchOptions, cacheKey, cacheTtlSeconds],
    );

    useEffect(() => {
      if (!fetchOnOpen) {
        handleQuery();
      }
    }, [fetchOnOpen, handleQuery]);

    return (
      <ExtTreeSelect
        {...props}
        treeData={options}
        showSearch={{
          onSearch: props.showSearch ? debounce(handleQuery, 500) : undefined,
        }}
        onOpenChange={(open) => {
          if (open && fetchOnOpen && fetchEnabled && (refetchOnOpen || !fetched)) {
            handleQuery();
          }
          props.onOpenChange?.(open);
        }}
      />
    );
  },
);
