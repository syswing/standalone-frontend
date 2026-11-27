export const PAGE_SIZE_DESKTOP = 10
export const PAGE_SIZE_MOBILE = 5

export const getPageSize = (isMobile: boolean): number =>
  isMobile ? PAGE_SIZE_MOBILE : PAGE_SIZE_DESKTOP

export const getTotalPages = (total: number, pageSize: number): number =>
  Math.ceil(total / pageSize)
