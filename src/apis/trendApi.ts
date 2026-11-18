import apiClient from '@/apis/apiClient';
import type { ApiWrap } from '@/types/api';

/** 최신 트렌드 키워드: GET /api/latest-trends */
export async function latest(limit?: number): Promise<string[]> {
  const res = await apiClient.get<ApiWrap<string[]>>('/latest-trends');
  const keywords = Array.isArray(res.data?.data) ? res.data.data : [];
  return typeof limit === 'number' ? keywords.slice(0, limit) : keywords;
}
