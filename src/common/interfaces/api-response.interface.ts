export interface PaginationMeta {
  currentPage: number;
  totalPage: number;
  perPage: number;
  totalData: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiResponse<T = unknown> {
  data: T | null;
  meta?: PaginationMeta;
  code: number;
  message: string;
  success: boolean;
}
