"use client"

import { useCallback, useMemo, useState } from "react"
import type { ListLimit, ListQueryParams, ListResponseMeta } from "@/api/BaseApi"

export const LIST_LIMIT_OPTIONS: Array<{ label: string; value: ListLimit }> = [
  { label: "10", value: 10 },
  { label: "50", value: 50 },
  { label: "All", value: "all" },
]

export interface UseListQueryOptions {
  initialPage?: number
  initialLimit?: ListLimit
  initialSearch?: string
  sortBy?: string
  sortWith?: "ASC" | "DESC"
}

const emptyMeta: ListResponseMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
}

export function useListQuery(options: UseListQueryOptions = {}) {
  const [page, setPageState] = useState(options.initialPage ?? 1)
  const [limit, setLimitState] = useState<ListLimit>(options.initialLimit ?? 10)
  const [search, setSearchState] = useState(options.initialSearch ?? "")
  const [meta, setMeta] = useState<ListResponseMeta>({
    ...emptyMeta,
    page: options.initialPage ?? 1,
    limit: options.initialLimit ?? 10,
  })

  const queryParams = useMemo<ListQueryParams>(
    () => ({
      page,
      limit,
      search: search.trim() || undefined,
      sortBy: options.sortBy,
      sortWith: options.sortWith,
    }),
    [limit, options.sortBy, options.sortWith, page, search]
  )

  const setPage = useCallback((nextPage: number) => {
    setPageState(Math.max(1, nextPage))
  }, [])

  const setLimit = useCallback((nextLimit: ListLimit) => {
    setLimitState(nextLimit)
    setPageState(1)
  }, [])

  const setSearch = useCallback((nextSearch: string) => {
    setSearchState(nextSearch)
    setPageState(1)
  }, [])

  const reset = useCallback(() => {
    setPageState(options.initialPage ?? 1)
    setLimitState(options.initialLimit ?? 10)
    setSearchState(options.initialSearch ?? "")
    setMeta({
      ...emptyMeta,
      page: options.initialPage ?? 1,
      limit: options.initialLimit ?? 10,
    })
  }, [options.initialLimit, options.initialPage, options.initialSearch])

  return {
    page,
    limit,
    search,
    meta,
    totalItems: meta.total,
    totalPages: meta.totalPages,
    queryParams,
    setPage,
    setLimit,
    setSearch,
    setMeta,
    reset,
  }
}
