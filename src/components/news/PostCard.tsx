import { Link } from '@tanstack/react-router';
import { CalendarDays, Heart, MessageCircle, Share2, ArrowLeft, ArrowRight } from 'lucide-react';
import { usePlatform, useText } from '@/components/platform/context';
import type { NewsPost } from '@/features/news/domain';

export function PostCard({ post }: { post: NewsPost }) {
  const { language } = usePlatform();
  const t = useText();
  const title = language === 'ar' ? post.title : post.title_en || post.title;
  const summary = language === 'ar' ? post.summary : post.summary_en || post.summary;
  const formattedDate = new Date(post.published_at || post.created_at).toLocaleDateString(
    language === 'ar' ? 'ar-JO' : 'en-GB',
    { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Amman' }
  );

  return (
    <article className="panel flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      {post.cover_url && (
        <Link to="/news/$postId" params={{ postId: post.id }} className="block aspect-[16/9] overflow-hidden bg-muted">
          <img
            src={post.cover_url}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            loading="lazy"
          />
        </Link>
      )}
      <div className="p-5 flex-1 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="badge badge-success">{post.category}</span>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <CalendarDays size={12} />
            {formattedDate}
          </span>
        </div>

        <Link to="/news/$postId" params={{ postId: post.id }} className="group">
          <h2 className="text-base font-semibold leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2">
            {title}
          </h2>
        </Link>

        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3 flex-1">
          {summary}
        </p>

        <div className="pt-3 border-t flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Heart size={13} />
              {post.likes_count}
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageCircle size={13} />
              {post.comments_count}
            </span>
            <span className="inline-flex items-center gap-1">
              <Share2 size={13} />
              {post.shares_count}
            </span>
          </div>

          <Link
            to="/news/$postId"
            params={{ postId: post.id }}
            className="inline-flex items-center gap-1 text-primary font-medium hover:underline"
          >
            {t('اقرأ المزيد', 'Read more')}
            {language === 'ar' ? <ArrowLeft size={13} /> : <ArrowRight size={13} />}
          </Link>
        </div>
      </div>
    </article>
  );
}
