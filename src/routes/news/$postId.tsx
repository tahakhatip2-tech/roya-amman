import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Newspaper } from 'lucide-react';
import { pageHead } from '@/features/operations/meta';
import { newsPostDetailOptions } from '@/features/news/queries';
import { NewsPortalLayout } from '@/components/news/NewsAppBar';
import { PostDetailView } from '@/components/news/PostDetail';
import { useText } from '@/components/platform/context';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/news/$postId')({
  head: () =>
    pageHead('تفاصيل المنشور — رؤية عمان', 'Read full post details, comments, and interactions on RU’YA AMMAN.'),
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(newsPostDetailOptions(params.postId)),
  component: NewsPostDetailPage,
});

function NewsPostDetailPage() {
  const { postId } = Route.useParams();
  const { data } = useSuspenseQuery(newsPostDetailOptions(postId));
  const t = useText();

  return (
    <NewsPortalLayout>
      {!data ? (
        <div className="panel empty-state max-w-lg mx-auto">
          <Newspaper />
          <p>{t('لم يتم العثور على هذا المنشور.', 'This post could not be found.')}</p>
          <Button variant="outline" asChild>
            <Link to="/news">{t('العودة إلى المدونة', 'Back to news')}</Link>
          </Button>
        </div>
      ) : (
        <PostDetailView post={data.post} initialComments={data.comments} />
      )}
    </NewsPortalLayout>
  );
}
