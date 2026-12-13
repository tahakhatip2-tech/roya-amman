import { queryOptions } from '@tanstack/react-query';
import { getNewsPostDetail, getNewsPosts } from './news.functions';

export const newsPostsOptions = (category?: string, search?: string) =>
  queryOptions({
    queryKey: ['news', 'posts', category ?? 'الكل', search ?? ''],
    queryFn: () => getNewsPosts({ data: { category, search } }),
    staleTime: 30_000,
  });

export const newsPostDetailOptions = (postId: string) =>
  queryOptions({
    queryKey: ['news', 'post', postId],
    queryFn: () => getNewsPostDetail({ data: { postId } }),
    staleTime: 15_000,
  });
