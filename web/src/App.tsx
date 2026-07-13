import { type FormEvent, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { generateBlog, type BlogRequest, type BlogResult } from "./api";

const initialForm: BlogRequest = {
  topic: "",
  audience: "general readers",
  tone: "informative and engaging",
  imageOptions: { enabled: true, maximum: 3 },
};

function downloadMarkdown(markdown: string) {
  const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "blog-post.md";
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [form, setForm] = useState<BlogRequest>(initialForm);
  const [result, setResult] = useState<BlogResult>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [view, setView] = useState<"preview" | "markdown">("preview");
  const [copied, setCopied] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(undefined);
    try {
      setResult(await generateBlog(form));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Blog generation failed");
    } finally {
      setLoading(false);
    }
  }

  async function copyMarkdown() {
    if (!result) return;
    await navigator.clipboard.writeText(result.markdown);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <main className="app-shell">
      <header className="masthead">
        <a className="brand" href="/" aria-label="BlogForge home">
          <span className="brand-mark">B</span>
          <span>BlogForge</span>
        </a>
        <span className="status-pill"><i /> Research-aware writing agent</span>
      </header>

      <section className="hero">
        <p className="eyebrow">From an idea to a publish-ready article</p>
        <h1>Write with depth.<br /><em>Publish with confidence.</em></h1>
        <p className="hero-copy">
          Give BlogForge a topic. It decides what to research, builds the article,
          and creates visuals only when they add something useful.
        </p>
      </section>

      <div className="workspace">
        <form className="composer" onSubmit={submit}>
          <div className="card-heading">
            <div><span className="step">01</span><h2>Shape your article</h2></div>
            <span className="required-note">All fields are editable</span>
          </div>

          <label>
            Topic
            <textarea
              required
              minLength={3}
              rows={4}
              placeholder="What should the article explore?"
              value={form.topic}
              onChange={(event) => setForm({ ...form, topic: event.target.value })}
            />
          </label>

          <div className="field-grid">
            <label>
              Audience
              <input
                value={form.audience}
                onChange={(event) => setForm({ ...form, audience: event.target.value })}
              />
            </label>
            <label>
              Tone
              <input
                value={form.tone}
                onChange={(event) => setForm({ ...form, tone: event.target.value })}
              />
            </label>
          </div>

          <div className="image-control">
            <label className="toggle-row">
              <span>
                <strong>Generate useful visuals</strong>
                <small>The agent decides whether the article needs them.</small>
              </span>
              <input
                type="checkbox"
                checked={form.imageOptions.enabled}
                onChange={(event) => setForm({
                  ...form,
                  imageOptions: { ...form.imageOptions, enabled: event.target.checked },
                })}
              />
            </label>
            {form.imageOptions.enabled && (
              <label className="range-row">
                Maximum images
                <input
                  type="range"
                  min="1"
                  max="3"
                  value={form.imageOptions.maximum}
                  onChange={(event) => setForm({
                    ...form,
                    imageOptions: { ...form.imageOptions, maximum: Number(event.target.value) },
                  })}
                />
                <output>{form.imageOptions.maximum}</output>
              </label>
            )}
          </div>

          <button className="generate-button" disabled={loading} type="submit">
            {loading ? <><span className="spinner" /> Forging your article…</> : <>Generate article <span>→</span></>}
          </button>
          {loading && <p className="waiting-note">Research and image generation can take a few minutes.</p>}
          {error && <p className="error-message" role="alert">{error}</p>}
        </form>

        <section className={`result-card ${result ? "has-result" : ""}`}>
          {!result ? (
            <div className="empty-state">
              <div className="empty-icon">✦</div>
              <h2>Your article will appear here</h2>
              <p>Complete the brief and BlogForge will take it from there.</p>
              <div className="process-list">
                <span>Research</span><b>→</b><span>Write</span><b>→</b><span>Illustrate</span>
              </div>
            </div>
          ) : (
            <>
              <div className="result-toolbar">
                <div className="tabs">
                  <button className={view === "preview" ? "active" : ""} onClick={() => setView("preview")}>Preview</button>
                  <button className={view === "markdown" ? "active" : ""} onClick={() => setView("markdown")}>Markdown</button>
                </div>
                <div className="actions">
                  <button onClick={copyMarkdown}>{copied ? "Copied" : "Copy"}</button>
                  <button onClick={() => downloadMarkdown(result.markdown)}>Download</button>
                </div>
              </div>

              <div className="result-meta">
                <span>{result.researchRequired ? "Live research used" : "No live research needed"}</span>
                <span>{result.images.length} generated image{result.images.length === 1 ? "" : "s"}</span>
              </div>

              {view === "preview" ? (
                <article className="markdown-body">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.markdown}</ReactMarkdown>
                </article>
              ) : (
                <pre className="raw-markdown">{result.markdown}</pre>
              )}

              {result.imageErrors.length > 0 && (
                <details className="warning-details">
                  <summary>Some images could not be generated</summary>
                  {result.imageErrors.map((message) => <p key={message}>{message}</p>)}
                </details>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
