import { useEffect, useMemo, useRef, useState } from "react";
import {
  categories,
  challenges,
  difficulties,
  type Category,
  type Challenge,
  type Difficulty,
} from "./challenges";

type Route = { page: string; id?: string };
type Project = {
  challengeId: string;
  savedAt: string;
  checked: number[];
  notes: string;
  link: string;
  screenshot?: string;
  completed: boolean;
};

const projectKey = "tinkerquest-projects-v1";
const iconPaths: Record<string, React.ReactNode> = {
  cube: (
    <>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
      <path d="m4.3 7.3 7.7 4.4 7.7-4.4M12 21v-9.3" />
    </>
  ),
  architecture: (
    <>
      <path d="M3 21h18M5 21V9l7-5 7 5v12" />
      <path d="M9 21v-6h6v6M9 10h.01M15 10h.01" />
    </>
  ),
  soccer: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m9.5 9.5 2.5-2 2.5 2-.9 3h-3.2l-.9-3ZM7 16l3.4-3.5M17 16l-3.4-3.5M12 7.5V3M7 16l-2.5.5M17 16l2.5.5" />
    </>
  ),
  vehicle: (
    <>
      <path d="M5 17h14l1-5-3-4H7l-3 4 1 5Z" />
      <circle cx="7.5" cy="17.5" r="1.5" />
      <circle cx="16.5" cy="17.5" r="1.5" />
      <path d="M4 12h16M8 8l1.5 4M16 8l-1.5 4" />
    </>
  ),
  toy: (
    <>
      <rect x="5" y="7" width="14" height="12" rx="3" />
      <path d="M9 7V4m6 3V4M9 12h.01M15 12h.01M9 16h6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  spark: (
    <>
      <path d="m12 3 1.3 4.2L17 9l-3.7 1.8L12 15l-1.3-4.2L7 9l3.7-1.8L12 3ZM5 16l.7 2.3L8 19l-2.3.7L5 22l-.7-2.3L2 19l2.3-.7L5 16ZM19 14l.6 1.8 1.9.7-1.9.6L19 19l-.6-1.9-1.9-.6 1.9-.7L19 14Z" />
    </>
  ),
  folder: (
    <>
      <path d="M3 6h7l2 2h9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z" />
      <path d="M3 10h18" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7h.01" />
    </>
  ),
  arrow: (
    <>
      <path d="M5 12h14m-5-5 5 5-5 5" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  external: (
    <>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M18 13v6H5V6h6" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7M10 11v5M14 11v5" />
    </>
  ),
  back: <path d="m15 18-6-6 6-6" />,
  link: (
    <>
      <path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.1 1.1" />
      <path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.1-1.1" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4m-4 4 4-4 4 4" />
      <path d="M4 15v5h16v-5" />
    </>
  ),
};

function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

const categoryIcon = (category: Category) =>
  category === "Architecture"
    ? "architecture"
    : category === "Soccer Equipment"
      ? "soccer"
      : category === "Vehicles"
        ? "vehicle"
        : "toy";

function parseRoute(): Route {
  const path = window.location.hash.replace(/^#\/?/, "").split("?")[0];
  const [page = "", id] = path.split("/");
  return { page: page || "home", id };
}

function go(page: string) {
  window.location.hash = `/${page}`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function useProjects() {
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(projectKey) || "[]");
      if (!Array.isArray(stored)) return [];

      return stored.map((project: Project) => {
        const challenge = challenges.find((item) => item.id === project.challengeId);
        const checked = Array.isArray(project.checked) ? project.checked : [];
        return {
          ...project,
          checked,
          completed: Boolean(challenge && checked.length === challenge.requirements.length),
        };
      });
    } catch {
      return [];
    }
  });
  useEffect(() => localStorage.setItem(projectKey, JSON.stringify(projects)), [projects]);
  return [projects, setProjects] as const;
}

function Button({
  children,
  variant = "primary",
  onClick,
  disabled,
  className = "",
  type = "button",
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

function Logo() {
  return (
    <button className="logo" onClick={() => go("home")} aria-label="TinkerQuest home">
      <span className="logo-cube">
        <Icon name="cube" size={23} />
      </span>
      <span>
        Tinker<span>Quest</span>
      </span>
    </button>
  );
}

const navItems = [
  ["home", "Home", "cube"],
  ["find", "Find a Challenge", "spark"],
  ["projects", "My Projects", "folder"],
  ["about", "About", "info"],
];

function Shell({ route, children }: { route: Route; children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="nav-inner">
          <Logo />
          <nav aria-label="Main navigation">
            {navItems.map(([page, label]) => (
              <button
                key={page}
                className={route.page === page ? "active" : ""}
                onClick={() => go(page)}
              >
                {label}
              </button>
            ))}
          </nav>
          <Button className="nav-cta" onClick={() => go("find")}>
            Start a Quest <Icon name="arrow" size={17} />
          </Button>
        </div>
      </header>
      <main>{children}</main>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {navItems.map(([page, label, icon]) => (
          <button
            key={page}
            className={route.page === page ? "active" : ""}
            onClick={() => go(page)}
          >
            <Icon name={icon} size={20} />
            <span>
              {label === "Find a Challenge" ? "Find" : label === "My Projects" ? "Projects" : label}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function SectionTitle({
  eyebrow,
  title,
  text,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
}) {
  return (
    <div className="section-heading">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function Home() {
  return (
    <>
      <section className="hero blueprint">
        <div className="orb orb-one" />
        <div className="orb orb-two" />
        <div className="container hero-grid">
          <div className="hero-copy reveal">
            <span className="eyebrow">
              <Icon name="spark" size={15} /> 3D ideas, instantly
            </span>
            <h1>
              Your design quest <span>begins here.</span>
            </h1>
            <p>
              Get a personalized Tinkercad challenge in seconds. Pick a category, choose your level,
              set your time, and start building.
            </p>
            <div className="button-row">
              <Button onClick={() => go("find")}>
                Start a Quest <Icon name="arrow" size={18} />
              </Button>
              <Button variant="secondary" onClick={() => go("projects")}>
                View My Projects
              </Button>
            </div>
            <div className="hero-meta">
              <span>
                <Icon name="check" size={15} /> Always free
              </span>
              <span>
                <Icon name="check" size={15} /> No sign-up
              </span>
              <span>
                <Icon name="check" size={15} /> 12 challenges
              </span>
            </div>
          </div>
          <div className="hero-visual reveal delay">
            <div className="floating-card fc-one">
              <Icon name="architecture" />
              <span>Architecture</span>
            </div>
            <div className="quest-cube">
              <div className="cube-lines">
                <Icon name="cube" size={118} />
              </div>
              <div className="cube-glow" />
            </div>
            <div className="challenge-mini">
              <span className="badge beginner">Beginner</span>
              <h3>Museum of the Future</h3>
              <div className="mini-line">
                <span />
                <b>15 min quest</b>
              </div>
            </div>
            <div className="floating-card fc-two">
              <Icon name="vehicle" />
              <span>Vehicles</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section container">
        <SectionTitle
          eyebrow="Simple by design"
          title="From blank canvas to big idea"
          text="Three quick steps. One challenge built around you."
        />
        <div className="steps">
          {[
            [
              "01",
              "Choose your category",
              "Pick a world you want to explore, from iconic buildings to playful robots.",
            ],
            [
              "02",
              "Set difficulty and time",
              "Choose the challenge level and session length that fits your day.",
            ],
            [
              "03",
              "Build, then save",
              "Follow focused requirements, track progress, and save your finished project.",
            ],
          ].map(([num, title, text], i) => (
            <div className="step-card reveal" key={num}>
              <span className="step-num">{num}</span>
              <div className="step-icon">
                <Icon name={["architecture", "clock", "check"][i]} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section surface-section">
        <div className="container">
          <SectionTitle
            eyebrow="Pick your path"
            title="What will you make today?"
            text="Explore a focused collection of Tinkercad-ready design prompts."
          />
          <div className="category-grid">
            {categories.map((cat, i) => (
              <button
                className="category-preview"
                key={cat}
                onClick={() => go(`find?category=${encodeURIComponent(cat)}`)}
              >
                <span className={`category-icon tone-${i}`}>
                  <Icon name={categoryIcon(cat)} size={30} />
                </span>
                <span>
                  <b>{cat}</b>
                  <small>{challenges.filter((c) => c.category === cat).length} challenges</small>
                </span>
                <Icon name="arrow" size={18} />
              </button>
            ))}
          </div>
          <div className="level-strip">
            <div>
              <span className="signal-dot" />
              Find your level
            </div>
            {difficulties.map((d) => (
              <div key={d}>
                <span className={`badge ${d.toLowerCase()}`}>{d}</span>
                <small>
                  {d === "Beginner"
                    ? "Start simple"
                    : d === "Intermediate"
                      ? "Build your skills"
                      : "Push your limits"}
                </small>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

function ChoiceCard({
  selected,
  onClick,
  icon,
  title,
  text,
  meta,
}: {
  selected: boolean;
  onClick: () => void;
  icon?: string;
  title: string;
  text: string;
  meta?: string;
}) {
  return (
    <button
      className={`choice-card ${selected ? "selected" : ""}`}
      onClick={onClick}
      aria-pressed={selected}
    >
      {icon && (
        <span className="choice-icon">
          <Icon name={icon} size={27} />
        </span>
      )}
      <span className="choice-body">
        <b>{title}</b>
        <small>{text}</small>
        {meta && <em>{meta}</em>}
      </span>
      <span className="radio">{selected && <span />}</span>
    </button>
  );
}

function FindChallenge({
  onResult,
}: {
  onResult: (challenge: Challenge, matches: Challenge[], filters: string) => void;
}) {
  const params = new URLSearchParams(window.location.hash.split("?")[1] || "");
  const initial = params.get("category") as Category | null;
  const [category, setCategory] = useState<Category | null>(
    categories.includes(initial as Category) ? initial : null,
  );
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [time, setTime] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const done = [category, difficulty, time !== null].filter(Boolean).length;
  const generate = () => {
    if (!category || !difficulty || time === null) return;
    setLoading(true);
    const exact = challenges.filter(
      (c) => c.category === category && c.difficulty === difficulty && c.timeBucketMinutes === time,
    );
    const filterKey = `${category}|${difficulty}|${time}`;
    setTimeout(() => {
      setLoading(false);
      if (exact.length) onResult(exact[0], exact, filterKey);
      else onResult(findNearest(category, difficulty, time)[0], [], filterKey);
    }, 1000);
  };
  if (loading)
    return (
      <div className="loading-screen">
        <div className="spin-cube">
          <Icon name="cube" size={72} />
        </div>
        <h2>Building your quest...</h2>
        <p>Matching your category, level, and time to the perfect build.</p>
      </div>
    );
  return (
    <section className="page-section container selector-page">
      <div className="page-intro">
        <span className="eyebrow">Quest builder</span>
        <h1>Find your next build</h1>
        <p>Make three quick choices. We’ll handle the inspiration.</p>
      </div>
      <div className="progress-head">
        <div>
          {[1, 2, 3].map((n, i) => (
            <div className={done > i ? "complete" : done === i ? "current" : ""} key={n}>
              <span>{done > i ? <Icon name="check" size={14} /> : n}</span>
              <b>{["Category", "Difficulty", "Time"][i]}</b>
              {i < 2 && <i />}
            </div>
          ))}
        </div>
        <strong>{Math.round((done / 3) * 100)}%</strong>
      </div>
      <div className="selector-block">
        <div className="selector-title">
          <span>01</span>
          <div>
            <h2>Choose a category</h2>
            <p>What kind of world do you want to build?</p>
          </div>
        </div>
        <div className="choice-grid categories">
          {categories.map((cat) => (
            <ChoiceCard
              key={cat}
              selected={category === cat}
              onClick={() => setCategory(cat)}
              icon={categoryIcon(cat)}
              title={cat}
              text={`${challenges.filter((c) => c.category === cat).length} curated quests`}
            />
          ))}
        </div>
      </div>
      <div className="selector-block">
        <div className="selector-title">
          <span>02</span>
          <div>
            <h2>Choose your difficulty</h2>
            <p>Set the challenge level that feels right.</p>
          </div>
        </div>
        <div className="choice-grid difficulty">
          {difficulties.map((d) => (
            <ChoiceCard
              key={d}
              selected={difficulty === d}
              onClick={() => setDifficulty(d)}
              title={d}
              text={
                d === "Beginner"
                  ? "Quick and easy to understand: things that are easy to build."
                  : d === "Intermediate"
                    ? "Several parts and some planning: needs more time and planning."
                    : "Detailed, creative, and challenging: the hardest builds."
              }
              meta={
                d === "Beginner" ? "Start here" : d === "Intermediate" ? "Level up" : "Go further"
              }
            />
          ))}
        </div>
      </div>
      <div className="selector-block">
        <div className="selector-title">
          <span>03</span>
          <div>
            <h2>How much time do you have?</h2>
            <p>Each time choice unlocks a different project.</p>
          </div>
        </div>
        <div className="time-grid">
          {[
            [15, "15 minutes"],
            [30, "30 minutes"],
            [60, "60 minutes"],
            [Infinity, "No time limit"],
          ].map(([value, label]) => (
            <button
              key={String(value)}
              onClick={() => setTime(value as number)}
              className={time === value ? "selected" : ""}
            >
              <Icon name="clock" size={20} />
              <b>{label}</b>
              {value === Infinity && <small>Great for creativity, with no stress.</small>}
            </button>
          ))}
        </div>
      </div>
      <div className="generate-bar">
        <div>
          <Icon name="spark" />
          <span>
            <b>Ready to discover your quest?</b>
            <small>
              {done < 3
                ? `${3 - done} choice${3 - done === 1 ? "" : "s"} left to make`
                : "Your custom challenge is ready"}
            </small>
          </span>
        </div>
        <Button disabled={done < 3} onClick={generate}>
          Generate My Challenge <Icon name="arrow" size={18} />
        </Button>
      </div>
    </section>
  );
}

function findNearest(category: Category, difficulty: Difficulty, time: number) {
  const rank = difficulties.indexOf(difficulty);
  return [...challenges]
    .sort((a, b) => {
      const score = (c: Challenge) =>
        (c.category === category ? 0 : 1000) +
        Math.abs(difficulties.indexOf(c.difficulty) - rank) * 200 +
        (time === Infinity ? 0 : Math.abs(c.timeBucketMinutes - time));
      return score(a) - score(b);
    })
    .slice(0, 2);
}

function Badge({ difficulty }: { difficulty: Difficulty }) {
  return <span className={`badge ${difficulty.toLowerCase()}`}>{difficulty}</span>;
}

function ChallengeResult({
  challenge,
  matches,
  filterKey,
  onSelect,
}: {
  challenge: Challenge;
  matches: Challenge[];
  filterKey: string;
  onSelect: (c: Challenge) => void;
}) {
  const [current, setCurrent] = useState(challenge);
  const [shuffle, setShuffle] = useState(false);
  const seen = useRef<string[]>([challenge.id]);
  const another = () => {
    if (matches.length < 2) return;
    let available = matches.filter((c) => !seen.current.includes(c.id));
    if (!available.length) {
      seen.current = [current.id];
      available = matches.filter((c) => c.id !== current.id);
    }
    setShuffle(true);
    setTimeout(() => {
      const next = available[Math.floor(Math.random() * available.length)];
      seen.current.push(next.id);
      setCurrent(next);
      setShuffle(false);
    }, 280);
  };
  if (!matches.length) {
    const suggestions = findNearest(
      current.category,
      current.difficulty,
      current.timeBucketMinutes,
    );
    return (
      <section className="page-section container result-page">
        <div className="empty-result">
          <div className="empty-icon">
            <Icon name="spark" size={40} />
          </div>
          <span className="eyebrow">Keep exploring</span>
          <h1>No exact match yet.</h1>
          <p>
            Try these closest challenges instead, or adjust your filters to open up more options.
          </p>
        </div>
        <div className="suggestions">
          {suggestions.map((c) => (
            <ChallengeCard challenge={c} key={c.id} compact onClick={() => onSelect(c)} />
          ))}
        </div>
        <div className="center">
          <Button variant="secondary" onClick={() => go("find")}>
            Adjust filters
          </Button>
        </div>
      </section>
    );
  }
  return (
    <section className="page-section container result-page">
      <div className="result-kicker">
        <span className="eyebrow">
          <Icon name="spark" size={14} /> Quest matched
        </span>
        <h1>Your next challenge awaits.</h1>
        <p>Built around your choices. Ready when you are.</p>
      </div>
      <div className={`featured-challenge ${shuffle ? "shuffle" : ""}`}>
        <div className="challenge-art blueprint">
          <span className="art-icon">
            <Icon name={categoryIcon(current.category)} size={74} />
          </span>
          <div className="coordinate">TQ / {current.id.toUpperCase()}</div>
          <span className="difficulty-code">0{difficulties.indexOf(current.difficulty) + 1}</span>
        </div>
        <div className="challenge-content">
          <div className="tag-row">
            <span className="category-tag">
              <Icon name={categoryIcon(current.category)} size={15} />
              {current.category}
            </span>
            <Badge difficulty={current.difficulty} />
          </div>
          <h2>{current.title}</h2>
          <div className="time-label">
            <Icon name="clock" size={18} />
            <span>Suggested time</span>
            <b>{current.suggestedTime}</b>
          </div>
          <div className="build-description">
            <small>What you’ll build</small>
            <p>{current.description}</p>
          </div>
          <div className="preview-list">
            <small>First steps</small>
            {current.requirements.slice(0, 2).map((r, i) => (
              <div key={r.name}>
                <span>{i + 1}</span>
                <p>
                  <b>{r.name}</b>
                  {r.description}
                </p>
              </div>
            ))}
          </div>
          <div className="result-actions">
            <Button onClick={() => onSelect(current)}>
              Start This Challenge <Icon name="arrow" size={18} />
            </Button>
            <Button variant="secondary" onClick={another} disabled={matches.length < 2}>
              <Icon name="spark" size={17} /> Generate Another
            </Button>
          </div>
          {matches.length < 2 && (
            <small className="only-match">This is the only exact match for these filters.</small>
          )}
          <button className="text-button" onClick={() => go("find")}>
            Change filters
          </button>
        </div>
      </div>
      <div className="quest-note">
        <Icon name="info" size={19} />
        <span>
          <b>Your quest, your rules.</b> Adapt any requirement to match your style, tools, or
          imagination.
        </span>
      </div>
    </section>
  );
}

function ChallengeCard({
  challenge,
  compact,
  onClick,
}: {
  challenge: Challenge;
  compact?: boolean;
  onClick: () => void;
}) {
  return (
    <article className={`challenge-card ${compact ? "compact" : ""}`}>
      <div className="card-icon">
        <Icon name={categoryIcon(challenge.category)} size={28} />
      </div>
      <div className="tag-row">
        <Badge difficulty={challenge.difficulty} />
        <span>
          <Icon name="clock" size={14} />
          {challenge.suggestedTime}
        </span>
      </div>
      <h3>{challenge.title}</h3>
      <p>{challenge.description}</p>
      <Button variant="secondary" onClick={onClick}>
        View challenge <Icon name="arrow" size={16} />
      </Button>
    </article>
  );
}

function Workspace({
  challenge,
  projects,
  setProjects,
}: {
  challenge: Challenge;
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
}) {
  const existing = projects.find((p) => p.challengeId === challenge.id);
  const [checked, setChecked] = useState<number[]>(existing?.checked || []);
  const [bonusOpen, setBonusOpen] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const complete = checked.length === challenge.requirements.length;
  const save = () => {
    setProjects((prev) => {
      const old = prev.find((p) => p.challengeId === challenge.id);
      const next: Project = old
        ? { ...old, checked, completed: complete }
        : {
            challengeId: challenge.id,
            savedAt: new Date().toISOString(),
            checked,
            notes: "",
            link: "",
            completed: complete,
          };
      return old ? prev.map((p) => (p.challengeId === challenge.id ? next : p)) : [next, ...prev];
    });
    go("projects");
  };
  const markComplete = () => {
    setCelebrate(true);
    setProjects((prev) => {
      const old = prev.find((p) => p.challengeId === challenge.id);
      const next: Project = {
        challengeId: challenge.id,
        savedAt: old?.savedAt || new Date().toISOString(),
        checked,
        notes: old?.notes || "",
        link: old?.link || "",
        screenshot: old?.screenshot,
        completed: true,
      };
      return old ? prev.map((p) => (p.challengeId === challenge.id ? next : p)) : [next, ...prev];
    });
  };
  useEffect(() => {
    setProjects((prev) => {
      const saved = prev.find((p) => p.challengeId === challenge.id);
      if (!saved) return prev;

      return prev.map((p) =>
        p.challengeId === challenge.id
          ? {
              ...p,
              checked,
              completed: checked.length === challenge.requirements.length,
            }
          : p,
      );
    });
  }, [checked, challenge.id, challenge.requirements.length, setProjects]);
  return (
    <section className="workspace-page">
      {celebrate && (
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => (
            <i key={i} style={{ "--i": i } as React.CSSProperties} />
          ))}
        </div>
      )}
      <div className="workspace-head blueprint">
        <div className="container">
          <button className="back-link" onClick={() => go("find")}>
            <Icon name="back" size={17} /> Back to challenges
          </button>
          <div className="tag-row">
            <span className="category-tag">{challenge.category}</span>
            <Badge difficulty={challenge.difficulty} />
            <span className="time-tag">
              <Icon name="clock" size={15} />
              {challenge.suggestedTime}
            </span>
          </div>
          <h1>{challenge.title}</h1>
          <p>{challenge.description}</p>
        </div>
      </div>
      <div className="container workspace-grid">
        <div className="workspace-main">
          <div className="content-section">
            <span className="eyebrow">Mission brief</span>
            <h2>What you’ll build</h2>
            <p className="lead">{challenge.description}</p>
          </div>
          <div className="content-section">
            <div className="requirements-head">
              <div>
                <span className="eyebrow">Build sequence</span>
                <h2>Requirements</h2>
              </div>
              <b>
                {checked.length}/{challenge.requirements.length} complete
              </b>
            </div>
            <div className="progress-track">
              <span
                style={{ width: `${(checked.length / challenge.requirements.length) * 100}%` }}
              />
            </div>
            <div className="checklist">
              {challenge.requirements.map((r, i) => (
                <div className={`check-item ${checked.includes(i) ? "done" : ""}`} key={r.name}>
                  <button
                    className="checkbox"
                    aria-label={`${checked.includes(i) ? "Uncheck" : "Check"} ${r.name}`}
                    onClick={() =>
                      setChecked((x) => (x.includes(i) ? x.filter((n) => n !== i) : [...x, i]))
                    }
                  >
                    {checked.includes(i) ? <Icon name="check" size={17} /> : i + 1}
                  </button>
                  <div>
                    <h3>{r.name}</h3>
                    <p>{r.description}</p>
                    <div className="tip">
                      <Icon name="spark" size={16} />
                      <p>
                        <b>Tinkercad tip</b>
                        {r.tip}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button
            className={`bonus-card ${bonusOpen ? "open" : ""}`}
            onClick={() => setBonusOpen(!bonusOpen)}
            aria-expanded={bonusOpen}
          >
            <div>
              <span className="bonus-icon">
                <Icon name="spark" />
              </span>
              <span>
                <small>Optional</small>
                <b>Bonus Challenges</b>
              </span>
              <i>+</i>
            </div>
            {bonusOpen && (
              <ol className="bonus-list">
                {challenge.bonus.map((bonus) => (
                  <li key={bonus}>{bonus}</li>
                ))}
              </ol>
            )}
          </button>
          {complete && (
            <div className="complete-panel">
              <span>
                <Icon name="spark" size={30} />
              </span>
              <div>
                <h3>Challenge complete!</h3>
                <p>You checked every requirement. That’s a build worth celebrating.</p>
              </div>
              <Button onClick={markComplete}>Mark as Completed</Button>
            </div>
          )}
        </div>
        <aside className="workspace-side">
          <div className="side-card">
            <div className="side-art">
              <Icon name={categoryIcon(challenge.category)} size={54} />
            </div>
            <h3>Ready to start building?</h3>
            <p>Open Tinkercad in a new tab, then keep this checklist nearby.</p>
            <a
              className="btn btn-primary"
              href="https://www.tinkercad.com/"
              target="_blank"
              rel="noreferrer"
            >
              Open Tinkercad <Icon name="external" size={17} />
            </a>
            <Button variant="secondary" onClick={save}>
              {existing ? "Update Saved Project" : "Save to My Projects"}
            </Button>
          </div>
        </aside>
      </div>
    </section>
  );
}

function Projects({
  projects,
  setProjects,
  onContinue,
}: {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  onContinue: (c: Challenge) => void;
}) {
  const [tab, setTab] = useState("All");
  const shown = projects.filter(
    (p) => tab === "All" || (tab === "Completed" ? p.completed : !p.completed),
  );
  const completed = projects.filter((p) => p.completed).length;
  const favorite = useMemo(() => {
    const counts: Record<string, number> = {};
    projects.forEach((p) => {
      const c = challenges.find((x) => x.id === p.challengeId);
      if (c) counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
  }, [projects]);
  const update = (id: string, patch: Partial<Project>) =>
    setProjects((prev) => prev.map((p) => (p.challengeId === id ? { ...p, ...patch } : p)));
  const upload = (id: string, file?: File) => {
    if (!file || file.size > 1_500_000) return;
    const reader = new FileReader();
    reader.onload = () => update(id, { screenshot: String(reader.result) });
    reader.readAsDataURL(file);
  };
  return (
    <section className="page-section container projects-page">
      <div className="page-intro row">
        <div>
          <span className="eyebrow">Your build library</span>
          <h1>My Projects</h1>
          <p>Keep every idea, iteration, and finished model in one place.</p>
        </div>
        <Button onClick={() => go("find")}>
          Find a new challenge <Icon name="arrow" size={17} />
        </Button>
      </div>
      <div className="stats-row">
        <div>
          <span>
            <Icon name="folder" />
          </span>
          <p>
            <small>Total saved</small>
            <b>{projects.length}</b>
          </p>
        </div>
        <div>
          <span>
            <Icon name="check" />
          </span>
          <p>
            <small>Completed</small>
            <b>{completed}</b>
          </p>
        </div>
        <div>
          <span>
            <Icon name="spark" />
          </span>
          <p>
            <small>Favorite category</small>
            <b>{favorite}</b>
          </p>
        </div>
      </div>
      <div className="tabs" role="tablist">
        {["All", "In Progress", "Completed"].map((t) => (
          <button
            role="tab"
            aria-selected={tab === t}
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
            key={t}
          >
            {t}
            <span>
              {t === "All"
                ? projects.length
                : t === "Completed"
                  ? completed
                  : projects.length - completed}
            </span>
          </button>
        ))}
      </div>
      {!shown.length ? (
        <div className="empty-projects">
          <div className="empty-illustration">
            <Icon name="cube" size={76} />
            <span>?</span>
          </div>
          <h2>
            {projects.length ? `No ${tab.toLowerCase()} projects` : "Your first build starts here"}
          </h2>
          <p>
            {projects.length
              ? "Try another tab to see your saved quests."
              : "Find a challenge, open Tinkercad, and save your progress here."}
          </p>
          <Button onClick={() => go("find")}>
            Find your first challenge <Icon name="arrow" size={17} />
          </Button>
        </div>
      ) : (
        <div className="project-grid">
          {shown.map((p) => {
            const c = challenges.find((x) => x.id === p.challengeId)!;
            const progress = Math.round((p.checked.length / c.requirements.length) * 100);
            return (
              <article className="project-card" key={p.challengeId}>
                <div className="project-cover">
                  {p.screenshot ? (
                    <img src={p.screenshot} alt={`Screenshot of ${c.title}`} />
                  ) : (
                    <Icon name={categoryIcon(c.category)} size={48} />
                  )}
                  <label className="upload-button">
                    <Icon name="upload" size={15} /> Add image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => upload(p.challengeId, e.target.files?.[0])}
                    />
                  </label>
                </div>
                <div className="project-body">
                  <div className="tag-row">
                    <Badge difficulty={c.difficulty} />
                    <span className={`status ${p.completed ? "done" : ""}`}>
                      {p.completed ? "Completed" : "In progress"}
                    </span>
                  </div>
                  <h2>{c.title}</h2>
                  <p className="project-meta">
                    {c.category} · Saved {new Date(p.savedAt).toLocaleDateString()}
                  </p>
                  <div className="project-progress">
                    <div>
                      <span>Progress</span>
                      <b>{progress}%</b>
                    </div>
                    <div className="progress-track">
                      <span style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                  <label className="field-label">
                    <span>
                      <Icon name="link" size={15} />
                      Tinkercad design link
                    </span>
                    <input
                      value={p.link}
                      onChange={(e) => update(p.challengeId, { link: e.target.value })}
                      placeholder="https://tinkercad.com/things/..."
                    />
                  </label>
                  <label className="field-label">
                    <span>Personal notes</span>
                    <textarea
                      value={p.notes}
                      onChange={(e) => update(p.challengeId, { notes: e.target.value })}
                      placeholder="What did you learn? What would you change?"
                    />
                  </label>
                  <div className="project-actions">
                    <Button onClick={() => onContinue(c)}>
                      {p.completed ? "View" : "Continue"}
                    </Button>
                    {!p.completed && (
                      <Button
                        variant="secondary"
                        onClick={() =>
                          update(p.challengeId, {
                            completed: true,
                            checked: c.requirements.map((_, index) => index),
                          })
                        }
                      >
                        Mark complete
                      </Button>
                    )}
                    <button
                      className="icon-button danger"
                      aria-label={`Delete ${c.title}`}
                      onClick={() =>
                        setProjects((prev) => prev.filter((x) => x.challengeId !== p.challengeId))
                      }
                    >
                      <Icon name="trash" size={18} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function About() {
  return (
    <>
      <section className="about-hero blueprint">
        <div className="container">
          <span className="eyebrow">About the project</span>
          <h1>
            Less time wondering.
            <br />
            <span>More time making.</span>
          </h1>
          <p>TinkerQuest turns “What should I build?” into a clear, exciting creative mission.</p>
        </div>
      </section>
      <section className="section container about-grid">
        <div>
          <SectionTitle eyebrow="Why TinkerQuest" title="A launchpad for 3D creativity" />
          <p className="lead">
            TinkerQuest is a free challenge generator for Tinkercad artists, design students,
            hobbyists, and teachers. It exists for that moment when you want to practice—but can’t
            decide what to make.
          </p>
          <p>
            Every quest gives you a focused brief, practical requirements, and tool-specific tips.
            You choose the direction; TinkerQuest gives you the momentum.
          </p>
        </div>
        <div className="about-card">
          <div className="big-cube">
            <Icon name="cube" size={84} />
          </div>
          <small>Built for curious makers</small>
          <h3>
            No account. No pressure.
            <br />
            Just your next idea.
          </h3>
        </div>
      </section>
      <section className="section surface-section">
        <div className="container">
          <SectionTitle eyebrow="Our goals" title="Designed to move you forward" />
          <div className="goal-grid">
            {[
              [
                "01",
                "Make practice more fun",
                "Turn skill-building into a quest with a clear finish line.",
              ],
              [
                "02",
                "Help beginners begin",
                "Replace the blank canvas with an approachable first step.",
              ],
              [
                "03",
                "Explore unfamiliar paths",
                "Nudge makers toward categories and techniques they might not try.",
              ],
            ].map((x) => (
              <article key={x[0]}>
                <span>{x[0]}</span>
                <h3>{x[1]}</h3>
                <p>{x[2]}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section container open-source">
        <div>
          <span className="eyebrow">Open by default</span>
          <h2>Free to use. Built to share.</h2>
          <p>
            TinkerQuest is a free, front-end-only project. Your data stays in your browser, and the
            source is open for the community to learn from and improve.
          </p>
        </div>
        <a className="btn btn-secondary" href="#" onClick={(e) => e.preventDefault()}>
          View on GitHub <Icon name="external" size={17} />
        </a>
      </section>
      <Footer />
    </>
  );
}

function Footer() {
  return (
    <footer>
      <div className="container">
        <Logo />
        <p>Free and open source. Made for curious 3D designers.</p>
        <a href="#" onClick={(e) => e.preventDefault()}>
          GitHub repository <Icon name="external" size={14} />
        </a>
      </div>
    </footer>
  );
}

export default function App() {
  const [route, setRoute] = useState<Route>(parseRoute);
  const [result, setResult] = useState<{
    challenge: Challenge;
    matches: Challenge[];
    filters: string;
  } | null>(null);
  const [projects, setProjects] = useProjects();
  useEffect(() => {
    const h = () => setRoute(parseRoute());
    window.addEventListener("hashchange", h);
    if (!window.location.hash) go("home");
    return () => window.removeEventListener("hashchange", h);
  }, []);
  const openChallenge = (c: Challenge) => go(`workspace/${c.id}`);
  let content: React.ReactNode;
  if (route.page === "find")
    content = (
      <FindChallenge
        onResult={(challenge, matches, filters) => {
          setResult({ challenge, matches, filters });
          go("challenge");
        }}
      />
    );
  else if (route.page === "challenge" && result)
    content = <ChallengeResult {...result} onSelect={openChallenge} />;
  else if (route.page === "workspace") {
    const c = challenges.find((x) => x.id === route.id);
    content = c ? (
      <Workspace challenge={c} projects={projects} setProjects={setProjects} />
    ) : (
      <Home />
    );
  } else if (route.page === "projects")
    content = <Projects projects={projects} setProjects={setProjects} onContinue={openChallenge} />;
  else if (route.page === "about") content = <About />;
  else content = <Home />;
  return <Shell route={route}>{content}</Shell>;
}
