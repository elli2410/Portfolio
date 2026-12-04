"use client";

type Target = "home" | "about" | "projects" | "contact";

const ITEMS: { id: Target; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

/** The ELLI logotype, built on a 7-row pixel grid so it stays crisp at any size. */
const GLYPHS: string[][] = [
  ["1111", "1000", "1000", "1110", "1000", "1000", "1111"], // E
  ["1000", "1000", "1000", "1000", "1000", "1000", "1111"], // L
  ["1000", "1000", "1000", "1000", "1000", "1000", "1111"], // L
  ["111", "010", "010", "010", "010", "010", "111"], // I
];

function Wordmark() {
  const rects: React.ReactNode[] = [];
  let ox = 0;
  GLYPHS.forEach((g, gi) => {
    g.forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (v === "1") rects.push(<rect key={`${gi}-${x}-${y}`} x={ox + x} y={y} width="1" height="1" />);
      }),
    );
    ox += g[0].length + 1;
  });
  const w = ox - 1;
  return (
    <svg className="nav-mark" viewBox={`0 0 ${w} 10`} shapeRendering="crispEdges" aria-hidden="true">
      <g fill="currentColor">{rects}</g>
      <rect x="0" y="9" width={w - 4} height="1" className="nav-mark-bar" />
      <rect x={w - 3} y="9" width="3" height="1" className="nav-mark-tip" />
    </svg>
  );
}

export default function Nav({
  section,
  onNav,
}: {
  section: "home" | "projects" | "contact";
  onNav: (t: Target) => void;
}) {
  return (
    <header className="nav">
      <button type="button" className="nav-brand" onClick={() => onNav("home")} aria-label="Elli dev, back to the top">
        <Wordmark />
        <span className="nav-tag" aria-hidden="true">
          <b>DEV</b>
          <em>OPEN 24H</em>
        </span>
      </button>
      <nav aria-label="Main">
        <ul>
          {ITEMS.map((it) => {
            const active = it.id === section || (it.id === "home" && section === "home");
            return (
              <li key={it.id}>
                <button
                  type="button"
                  className={`nav-btn ${active && it.id !== "about" ? "is-active" : ""}`}
                  aria-current={active && it.id !== "about" ? "page" : undefined}
                  onClick={() => onNav(it.id)}
                >
                  {it.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
