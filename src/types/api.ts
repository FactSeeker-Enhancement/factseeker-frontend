/** Spring 공통 응답 (global.common.ApiResponse). 실패도 200으로 오는 API가 있어 success를 봐야 한다. */
export interface ApiWrap<T = unknown> {
  success?: boolean;
  message?: string;
  data?: T;
}
