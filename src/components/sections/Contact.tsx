"use client";

import { useRef, useState, type FormEvent } from "react";
import LitText from "@/components/LitText";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import type { PortfolioData } from "@/types/portfolio";

const ACCESS_KEY = "119658f1-7ebb-4eba-b010-d99db2e629ea"; // Web3Forms: public by design

type Status = "idle" | "sending" | "sent" | "error";
type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;

function validate(data: FormData): Errors {
  const get = (k: Field) => String(data.get(k) ?? "").trim();
  const errors: Errors = {};
  if (!get("name")) errors.name = "Enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(get("email"))) errors.email = "Enter an email like name@company.com.";
  if (!get("message")) errors.message = "Write a short message.";
  return errors;
}

export default function Contact({ data }: { data: PortfolioData }) {
  const root = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.matchMedia().add(MOTION, () => {
        // The panel opens from a framed card to the full width of the window
        gsap.fromTo(
          root.current,
          { clipPath: "inset(0% 9% 0% 9%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 12%", scrub: 0.3 },
          }
        );
        // The form is ruled line by line, like a page being prepared
        gsap
          .timeline({
            defaults: { duration: 1.2, ease: "expo.out", stagger: 0.14 },
            scrollTrigger: { trigger: q("form"), start: "top 82%", once: true },
          })
          .fromTo(q(".field"), { "--draw": 0 }, { "--draw": 1, ease: "expo.inOut" }, 0)
          .from(q(".field label"), { yPercent: 60, autoAlpha: 0 }, 0.35)
          .from(q(".send"), { autoAlpha: 0 }, 0.9);
      });
    },
    { scope: root }
  );

  const copy = () =>
    navigator.clipboard?.writeText(data.email).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      },
      () => {}
    );

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending" || status === "sent") return;
    const body = new FormData(e.currentTarget);
    const found = validate(body);
    setErrors(found);
    const firstBad = (["name", "email", "message"] as const).find((k) => found[k]);
    if (firstBad) {
      form.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(body.entries())),
      });
      const json = await res.json();
      if (!json.success) throw new Error("rejected");
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const busy = status === "sending" || status === "sent";
  const field = (name: Field) => ({
    name,
    id: `contact-${name}`,
    readOnly: busy,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
    onInput: () => errors[name] && setErrors((prev) => ({ ...prev, [name]: undefined })),
  });
  const error = (name: Field) =>
    errors[name] && (
      <span className="field-error" id={`contact-${name}-error`}>
        {errors[name]}
      </span>
    );

  return (
    <section id="contact" className="contact" ref={root}>
      <div className="contact-top">
        <LitText target=".contact-title" base={[0.227, 0.071, 0.114]} glow={[0.3, 0.085, 0.13]} rest={{ x: 0.34, y: 0.3 }} inPage />
        <div className="wrap">
          <h2 className="contact-title">Let&apos;s build something together.</h2>
        </div>
      </div>
      <div className="wrap">
        <div className="contact-grid">
          <div className="contact-direct">
            <p className="lead" data-lines>
              Hiring for an internship, or have a project in mind? Email me, or write here and I&apos;ll reply.
            </p>
            <p className="contact-email">
              <a href={`mailto:${data.email}`}>{data.email}</a>
              <button type="button" onClick={copy} aria-live="polite">
                {copied ? "Copied" : "Copy"}
              </button>
            </p>
            <ul className="social">
              {data.social.map((s) => (
                <li key={s.label}>
                  <a className="link" href={s.href} target="_blank" rel="noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <form ref={form} onSubmit={submit} noValidate>
            <input type="hidden" name="access_key" value={ACCESS_KEY} />
            <input type="hidden" name="subject" value="New message from your portfolio" />
            <input type="hidden" name="from_name" value="Mohammed Saif Portfolio" />
            <input type="checkbox" name="botcheck" tabIndex={-1} aria-hidden="true" hidden />
            <div className="field">
              <label htmlFor="contact-name">Name</label>
              <input type="text" autoComplete="name" {...field("name")} />
              {error("name")}
            </div>
            <div className="field">
              <label htmlFor="contact-email">Email</label>
              <input type="email" autoComplete="email" {...field("email")} />
              {error("email")}
            </div>
            <div className="field">
              <label htmlFor="contact-message">Message</label>
              <textarea rows={4} {...field("message")} />
              {error("message")}
            </div>
            <div className="send">
              <button type="submit" className="btn" aria-disabled={busy} data-magnet>
                {status === "sending" ? "Sending…" : status === "sent" ? "Message sent" : "Send message"}
              </button>
              <p aria-live="polite">
                {status === "sent" && "Thank you. I'll reply soon."}
                {status === "error" && "That didn't send. Try again, or email me directly."}
              </p>
            </div>
          </form>
        </div>
      </div>
      <footer className="footer wrap rule" data-rule>
        <p>
          © {new Date().getFullYear()} {data.name}
        </p>
        <a className="link" href="#top">
          Back to top
        </a>
      </footer>
    </section>
  );
}
