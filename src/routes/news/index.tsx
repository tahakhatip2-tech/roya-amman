import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Newspaper, Search } from 'lucide-react';
import { pageHead } from '@/features/operations/meta';
import { newsCategories } from '@/features/news/domain';
import { newsPostsOptions } from '@/features/news/queries';
import { NewsPortalLayout } from '@/components/news/NewsAppBar';
import { PostCard } from '@/components/news/PostCard';
import { useText } from '@/components/platform/context';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/news/')({
  head: () =>
    pageHead(
      'مدونة رؤية عمان',
      'تابع آخر منشورات ومبادرات رؤية عمان وشاركنا آراءك وشكاواك.'
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(newsPostsOptions()),
  component: NewsIndexPage,
});

function NewsIndexPage() {
  const t = useText();
  const [category, setCategory] = useState<string>('الكل');
  const [search, setSearch] = useState('');
  const { data } = useSuspenseQuery(newsPostsOptions(category, search));

  return (
    <NewsPortalLayout>
      <div className="space-y-8">
        <section className="panel p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-primary">
              <Newspaper size={15} />
              <span>{t('المدونة والبوابة العامة', 'Public News & Blog')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              {t('أخبار ومبادرات رؤية عمان', 'RU’YA AMMAN News & Initiatives')}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {t(
                'تابع أحدث أعمال المؤسسة ومشاريع النظافة وإدارة النفايات، وشاركنا تفاعلك أو ارفع شكوى واقتراحاً عبر الزر في الشريط العلوي.',
                'Follow our latest city operations, cleaning initiatives, and waste management milestones, or submit a complaint/suggestion from the top bar.'
              )}
            </p>
          </div>

          <div className="table-search w-full md:w-72 bg-background">
            <Search size={15} className="text-muted-foreground shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('ابحث في المنشورات…', 'Search posts…')}
              aria-label={t('ابحث في المنشورات', 'Search posts')}
            />
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-2">
          {newsCategories.map((cat) => (
            <Button
              key={cat}
              variant={category === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>

        {!data.posts.length ? (
          <div className="panel empty-state">
            <Newspaper />
            <p>{t('لا توجد منشورات مطابقة لبحثك حالياً.', 'No posts match your search right now.')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </NewsPortalLayout>
  );
}
