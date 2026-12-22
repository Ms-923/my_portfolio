import type { Metadata } from "next";
import { portfolioData as data } from "@/lib/data";
import { formatPeriod } from "@/lib/months";
import "./resume.css";

export const metadata: Metadata = { title: `${data.name}, résumé` };

/**
 * One A4 page, built from the same data as the site.
 * To refresh the PDF: open /resume, print, choose "Save as PDF" with margins
 * set to none, and replace public/Mohammed-Saif-Resume.pdf.
 */
export default function Resume() {
  const web = data.social.filter((s) => s.label === "LinkedIn" || s.label === "GitHub");
  const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  return (
    <main className="cv">
      <header>
        <h1>{data.name}</h1>
        <p>{data.headline}</p>
        <ul>
          <li>
            <a href={`mailto:${data.email}`}>{data.email}</a>
          </li>
          {web.map((s) => (
            <li key={s.label}>
              <a href={s.href}>{bare(s.href)}</a>
            </li>
          ))}
        </ul>
      </header>

      <section>
        <h2>Profile</h2>
        <p>{data.statement}</p>
      </section>

      <section>
        <h2>Experience</h2>
        <div>
          {data.experience.map((r) => (
            <div className="cv-row" key={r.title + r.organisation}>
              <p>
                <strong>{r.title}</strong>
                <span>{r.organisation}</span>
              </p>
              <p>{formatPeriod(r)}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Projects</h2>
        <div>
          {data.projects.map((p) => (
            <div className="cv-project" key={p.title}>
              <p>
                <strong>{p.title}</strong> {p.link && <a href={p.link}>{bare(p.link)}</a>}
              </p>
              <p>
                {p.description} {p.highlights[0]}
              </p>
              <p>Built with {p.tech.join(", ")}.</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Skills</h2>
        <dl>
          {data.skills.map((g) => (
            <div key={g.label}>
              <dt>{g.label}</dt>
              <dd>{g.skills.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2>Education</h2>
        <div>
          {data.education.map((e) => (
            <div className="cv-row" key={e.degree}>
              <p>
                <strong>{e.degree}</strong>
                <span>
                  {e.institution}
                  {e.result && `, ${e.result}`}
                </span>
              </p>
              <p>{e.period}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
