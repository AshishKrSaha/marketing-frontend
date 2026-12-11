import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useApi } from '../lib/api.js';
import { formatDate } from '../lib/format.js';
import { POST_SECTION_OPTIONS } from '../lib/constants.js';
import { Empty, ErrorNote, Loading, PageHead, PostCard } from '../components/ui.jsx';
import { Notebook } from '../components/StudioScenes.jsx';

export function Journal() {
  const [params, setParams] = useSearchParams();
  const section = params.get('section') || '';
  const { data, loading, error, reload } = useApi(`/posts${section ? `?section=${section}` : ''}`);

  return (
    <div className="page">
      <PageHead tag="Journal" title="Stories from the studio" lede="How we make things, how to look after them, and what we’ve been building." scene={<Notebook />}>
        <div className="chip-row" role="group" aria-label="Filter posts" style={{ margin: 'var(--space-5) 0 0' }}>
          <button type="button" className="chip" aria-pressed={!section} onClick={() => setParams({})}>
            All posts
          </button>
          {POST_SECTION_OPTIONS.map((o) => (
            <button
              type="button"
              key={o.value}
              className="chip"
              aria-pressed={section === o.value}
              onClick={() => setParams({ section: o.value })}
            >
              {o.label}
            </button>
          ))}
        </div>
      </PageHead>
      {loading && <Loading label="Loading posts" />}
      <ErrorNote error={error} onRetry={reload} />
      {data?.length === 0 && (
        <Empty title="No posts here yet">
          <p>Try another topic, or come back soon.</p>
        </Empty>
      )}
      {data?.length > 0 && (
        <div className="post-cards">
          {data.map((p) => (
            <PostCard key={p._id} post={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export function PostPage() {
  const { slug } = useParams();
  const { data: post, loading, error } = useApi(`/posts/${slug}`);

  if (loading) return <div className="page page-head"><Loading /></div>;
  if (error) {
    return (
      <div className="page page-head">
        <ErrorNote error={error} />
        <Link to="/journal">Back to the journal</Link>
      </div>
    );
  }

  return (
    <article className="page">
      <header className="page-head">
        <p><Link to="/journal">Journal</Link></p>
        <h1>{post.title}</h1>
        <p className="muted">
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        </p>
        {post.excerpt && <p className="lede">{post.excerpt}</p>}
      </header>
      {post.coverImage && (
        <img src={post.coverImage} alt="" style={{ borderRadius: 'var(--radius-m)', marginBottom: 'var(--space-6)' }} />
      )}
      <div className="prose">
        {post.body.split(/\n{2,}/).map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
      {post.images?.length > 0 && (
        <div className="product-grid" style={{ marginTop: 'var(--space-6)' }}>
          {post.images.map((src) => (
            <img key={src} src={src} alt="" style={{ borderRadius: 'var(--radius-s)' }} />
          ))}
        </div>
      )}
    </article>
  );
}
