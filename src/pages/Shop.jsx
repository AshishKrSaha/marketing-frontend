import { Link, useSearchParams } from 'react-router-dom';
import { useApi } from '../lib/api.js';
import { SECTIONS } from '../lib/constants.js';
import { DesignCard, Empty, ErrorNote, Loading, PageHead, PostCard, ProductCard } from '../components/ui.jsx';
import { CandleShelf, WashingLine } from '../components/Scenes.jsx';

const COPY = {
  crafts: {
    tag: 'Handmade shop',
    title: 'Arts & crafts',
    lede: 'Candles, painted shoes and pieces for your home, made by hand in small batches.',
    customTitle: 'Want something we haven’t made yet?',
    custom: 'Send us a sketch, a photo or just an idea, and we’ll make it for you.',
  },
  clothes: {
    tag: 'Made to your size',
    title: 'Clothes',
    lede: 'Knitwear and printed clothing. Made-to-order pieces are knitted to your measurements.',
    customTitle: 'Need a different size, colour or pattern?',
    custom: 'Tell us what you’d like and we’ll knit or print it for you.',
  },
};

export default function Shop({ section }) {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const meta = SECTIONS[section];
  const copy = COPY[section];

  const categories = useApi(`/categories?section=${section}`);
  const products = useApi(`/products?section=${section}${category ? `&category=${category}` : ''}`);
  const posts = useApi(`/posts?section=${section}&limit=3`);
  const designs = useApi(`/designs?section=${section}`);

  const pick = (slug) => setParams(slug ? { category: slug } : {}, { replace: true });

  return (
    <div className="page" data-dye={meta.dye}>
      <PageHead
        tag={copy.tag}
        title={copy.title}
        lede={copy.lede}
        dye={meta.dye}
        scene={section === 'clothes' ? <WashingLine /> : <CandleShelf />}
      >
        {categories.data?.length > 0 && (
          <div className="chip-row" role="group" aria-label="Filter by category" style={{ margin: 'var(--space-5) 0 0' }}>
            <button type="button" className="chip" aria-pressed={!category} onClick={() => pick('')}>
              Everything
            </button>
            {categories.data.map((c) => (
              <button
                type="button"
                key={c._id}
                className="chip"
                aria-pressed={category === c.slug}
                onClick={() => pick(c.slug)}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </PageHead>

      {products.loading && <Loading label="Loading products" />}
      <ErrorNote error={products.error} onRetry={products.reload} />
      {products.data?.length === 0 && (
        <Empty title="Nothing here yet">
          <p>New pieces are added often. In the meantime, you can ask us to make something for you.</p>
          <Link to={`/request-design?section=${section}`} className="btn">Request a design</Link>
        </Empty>
      )}
      {products.data?.length > 0 && (
        <div className="product-grid">
          {products.data.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}

      {designs.data?.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div>
              <span className="tag">Designs gallery</span>
              <h2>Custom pieces we’ve made for people</h2>
            </div>
            <Link to={`/request-design?section=${section}`} className="btn">Request a design</Link>
          </div>
          <div className="design-grid">
            {designs.data.map((d) => (
              <DesignCard key={d._id} design={d} />
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="request-strip">
          <div>
            <h2>{copy.customTitle}</h2>
            <p>{copy.custom}</p>
          </div>
          <Link to={`/request-design?section=${section}`} className="btn">Request a design</Link>
        </div>
      </section>

      {posts.data?.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div>
              <span className="tag">From the journal</span>
              <h2>Stories from the workshop</h2>
            </div>
            <Link to="/journal" className="btn btn-ghost">All posts</Link>
          </div>
          <div className="post-cards">
            {posts.data.map((p) => (
              <PostCard key={p._id} post={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
