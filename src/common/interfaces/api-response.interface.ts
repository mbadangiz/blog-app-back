export interface ApiResponse<T = unknown> {
  data: T | null;
  code: number;
  message: string;
  success: boolean;
}
