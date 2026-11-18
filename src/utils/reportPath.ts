/**
 * 결과 화면 주소. url은 실패 화면의 [다시 분석]이 같은 주소를 다시 접수할 때 쓴다
 * (상태 응답에는 원래 주소가 없어서). 공유 링크에서 url이 빠져도 화면은 token만으로 동작한다.
 */
export function reportPath(token: string, url?: string): string {
  const q = new URLSearchParams({ token });
  if (url) q.set('url', url);
  return `/report?${q.toString()}`;
}
