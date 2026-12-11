import { useEffect } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { useApi } from '../lib/api.js';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { PunchCards } from '../components/Scenes.jsx';
import { ErrorNote, Field, Loading, PageHead, ServiceGrid, Swatch } from '../components/ui.jsx';

export function Software() {
  const services = useApi('/services');
  const projects = useApi('/projects');
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const serviceId = params.get('service') || '';
  const chosen = services.data?.find((s) => s._id === serviceId);

  // Jump to #quote or #projects once the content above it has loaded.
  useEffect(() => {
    if (!location.hash || services.loading || projects.loading) return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.hash, location.key, services.loading, projects.loading]);

  const setServiceId = (id) => setParams(id ? { service: id } : {}, { replace: true });

  return (
    <div className="page" data-dye="indigo">
      <PageHead
        tag="Software studio"
        title="Software projects"
        lede="We build online shops, small SaaS products and chatbots, and we rescue MERN apps that stalled halfway. Any full-stack app you need, from first idea to launch."
        dye="indigo"
        scene={<PunchCards />}
      >
        <div className="btn-row">
          <a href="#quote" className="btn btn-light">Get a quote</a>
          <Link to="/meetings?topic=software" className="btn btn-ghost">Book a call</Link>
        </div>
      </PageHead>

      <section aria-labelledby="services-h">
        <div className="section-head">
          <div>
            <span className="tag">Our services</span>
            <h2 id="services-h">Pick a service to start your quote</h2>
          </div>
        </div>
        {services.loading && <Loading label="Loading services" />}
        <ErrorNote error={services.error} onRetry={services.reload} />
        {services.data && <ServiceGrid services={services.data} />}
      </section>

      {projects.data?.length > 0 && (
        <section className="section" id="projects">
          <div className="section-head">
            <div>
              <span className="tag">Our work</span>
              <h2>Projects we’ve delivered</h2>
            </div>
          </div>
          <div className="project-list">
            {projects.data.map((p) => (
              <Link to={`/software/projects/${p.slug}`} className="project-item" key={p._id}>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
                {p.techStack?.length > 0 && (
                  <ul className="stack" aria-label="Built with">
                    {p.techStack.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="section" id="quote">
        <div className="split">
          <div>
            <span className="tag">Get a quote</span>
            <h2>Tell us about your project</h2>
            <p className="lede">
              Tell us what you want to build or fix. We’ll reply with questions, a rough plan and a price range.
            </p>
            <p className="muted">
              Prefer to talk it through? <Link to="/meetings">Book a call</Link>.
            </p>
          </div>
          <div className="stitched">
            <div className="form" style={{ marginBottom: 'var(--space-4)' }}>
              <Field label="Service" hint="optional">
                <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                  <option value="">Not sure yet</option>
                  {services.data?.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <EnquiryForm
              key={serviceId}
              type="quote"
              submitLabel="Request a quote"
              subjectLabel="Project in one line"
              subjectPlaceholder="e.g. Online shop for my bakery with click-and-collect"
              messageLabel="Tell us more"
              messagePlaceholder="What should it do? Do you have an existing app, a deadline, a budget?"
              showBudget
              defaults={{ subject: chosen ? chosen.title : '' }}
              extra={serviceId ? { service: serviceId } : {}}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export function ProjectPage() {
  const { slug } = useParams();
  const { data: project, loading, error } = useApi(`/projects/${slug}`);

  if (loading) return <div className="page page-head"><Loading /></div>;
  if (error) {
    return (
      <div className="page page-head">
        <ErrorNote error={error} />
        <Link to="/software">Back to software</Link>
      </div>
    );
  }

  return (
    <article className="page" data-dye="indigo">
      <header className="page-head" data-dye="indigo">
        <p><Link to="/software#projects">Software projects</Link></p>
        <h1>{project.title}</h1>
        <p className="lede">{project.summary}</p>
        {project.techStack?.length > 0 && (
          <ul className="stack" aria-label="Built with">
            {project.techStack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
      </header>
      <div className="split">
        <div className="prose">
          {(project.body || '').split(/\n{2,}/).filter(Boolean).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          <div className="btn-row">
            {project.liveUrl && (
              <a className="btn" href={project.liveUrl} target="_blank" rel="noreferrer">Open the live site</a>
            )}
            {project.repoUrl && (
              <a className="btn btn-ghost" href={project.repoUrl} target="_blank" rel="noreferrer">View the code</a>
            )}
          </div>
        </div>
        <div className="gallery">
          {project.images?.length ? (
            project.images.map((src) => <img key={src} src={src} alt="" style={{ borderRadius: 'var(--radius-s)' }} />)
          ) : (
            <div className="gallery-main" style={{ aspectRatio: '16 / 10' }}>
              <Swatch title={project.title} />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
