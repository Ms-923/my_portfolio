import type { Education as Entry } from "@/types/portfolio";

export default function Education({ education }: { education: Entry[] }) {
  return (
    <section id="education" className="block">
      <div className="wrap">
        <h2 className="h-section" data-chars>
          Education
        </h2>
        <ol className="education">
          {education.map((e) => (
            <li key={e.degree} className="rule" data-rule>
              <p className="edu-when" data-lines>
                {e.period}
              </p>
              <div>
                <h3 data-lines>{e.degree}</h3>
                <p data-lines>{e.institution}</p>
              </div>
              <p className="edu-result">{e.result}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
