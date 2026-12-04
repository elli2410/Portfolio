"use client";

import { useState, type ComponentType, type CSSProperties } from "react";
import "./panels-live.css";
import { projects } from "@/data/projects";

/** Panels for the shop-and-bar scene: a project catalog, a cyberpunk skills terminal, and the contact terminal that grows out of the comms device on the counter. */

export type Skill = { icon: ComponentType<{ className?: string; style?: CSSProperties }>; label: string; color: string };
export type LinkItem = { label: string; href: string };

export function Catalog() {
  return (
    <div className="cat">
      <header className="cat-head">
        <span className="cat-eyebrow">01 / ARCHIVE</span>
        <h2 className="cat-title">Project catalog</h2>
        <span className="cat-count">{String(projects.length).padStart(2, "0")} ITEMS · IN STOCK</span>
      </header>
      <ul className="cat-grid">
        {projects.map((p, i) => (
          <li key={p.title} className="cat-card">
            <div className="cat-card-top">
              <span className="cat-code">P-{String(i + 1).padStart(2, "0")}</span>
              <span className="cat-tag">{p.tag}</span>
            </div>
            <h3 className="cat-name">{p.title}</h3>
            <p className="cat-desc">{p.description}</p>
            <ul className="cat-stack" aria-label="Tech stack">
              {p.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <div className="cat-links">
              {p.repoUrl && (
                <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="cat-btn">
                  View repo
                </a>
              )}
              {p.caseStudyUrl && (
                <a href={p.caseStudyUrl} target="_blank" rel="noopener noreferrer" className="cat-btn cat-btn-alt">
                  Case study
                </a>
              )}
              {p.repoNote && <span className="cat-note">{p.repoNote}</span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Terminal({ skills }: { skills: Skill[] }) {
  const [pick, setPick] = useState<number | null>(null);
  const chosen = pick === null ? null : skills[pick];
  return (
    <div className="tm">
      <div className="tm-bar" aria-hidden="true">
        <i /> <i /> <i />
        <span>elli@bar: ~/skills</span>
      </div>
      <div className="tm-body">
        <p className="tm-line">
          <b>$</b> ./toolkit --list
        </p>
        <p className="tm-dim">02 / TOOLKIT · {skills.length} modules loaded</p>
        <ul className="tm-grid">
          {skills.map(({ icon: Icon, label, color }, i) => (
            <li key={label}>
              <button
                type="button"
                className={`tm-skill ${pick === i ? "is-on" : ""}`}
                onClick={() => setPick(i)}
                aria-pressed={pick === i}
              >
                <Icon className="tm-icon" style={{ color }} aria-hidden="true" />
                <span>{label}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="tm-line" aria-live="polite">
          <b>$</b> {chosen ? `inspect ${chosen.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : "select a module"}
          <span className="tm-cursor" aria-hidden="true" />
        </p>
        {chosen && (
          <p className="tm-out">
            <span style={{ color: chosen.color }}>●</span> {chosen.label} — loaded, ready to build.
          </p>
        )}
      </div>
    </div>
  );
}

export function CommsContact({ email, links }: { email: string; links: LinkItem[] }) {
  return (
    <div className="cm">
      <div className="cm-lip" aria-hidden="true">
        <span className="cm-led" />
        <span className="cm-unit">COMMS UNIT · CH 04</span>
        <span className="cm-led cm-led-b" />
      </div>
      <div className="cm-screen">
        <p className="cm-head">04 / CONTACT · SECURE LINE</p>
        <p className="cm-msg">
          I&apos;m looking for a software or frontend internship. If you think I&apos;d be a good fit, I&apos;d love to hear from you.
        </p>
        <ul className="cm-menu">
          <li>
            <a href={`mailto:${email}`}>
              <span aria-hidden="true">&gt;</span> {email}
            </a>
          </li>
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target={l.href.startsWith("http") ? "_blank" : undefined}
                rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
              >
                <span aria-hidden="true">&gt;</span> {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
