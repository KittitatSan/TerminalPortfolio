import { useEffect, useRef, useState } from "react";

const WELCOME_MESSAGE = "Backend Developer Portfolio. Type 'help' to see available commands.";
const COMMANDS = [
  "discover",
  "help",
  "whoami",
  "projects",
  "project",
  "resume",
  "metrics",
  "skills",
  "experience",
  "contact",
  "tree",
  "ls",
  "cd",
  "pwd",
  "cat",
  "clear",
];
const ALIASES = {
  start: "discover",
  h: "help",
  "?": "help",
  cv: "resume",
  stats: "metrics",
  me: "whoami",
  proj: "projects",
  pj: "project",
  cls: "clear",
  dir: "ls",
};
const QUICK_ACTIONS = ["discover", "whoami", "experience", "skills", "resume", "projects", "contact", "help"];
const PROJECT_FILES = {
  terminal: "terminal-portfolio.txt",
  news: "personal-news-scraper.txt",
  dashboard: "realtime-dashboard.txt",
};
const STORAGE_KEYS = {
  commandHistory: "terminal.commandHistory",
  analytics: "terminal.analytics",
};
const FILE_SYSTEM = {
  type: "dir",
  children: {
    "experience.txt": {
      type: "file",
      content: [
        "Experience",
        "- Current Role: Backend Developer (API Engineering) at EnjoyBook",
        "  - Product Suite: EnjoyBook Web Platform + EnjoyBook Android App",
        "  - Web: https://enjoybook.co/",
        "  - Android: https://play.google.com/store/apps/details?id=com.enjoybook.enjoyread&hl=en&pli=1",
        "  - Ownership: API design, data modeling, endpoint implementation, integration workflows",
        "  - Impact: Improved reliability and reduced API response bottlenecks with query/caching optimizations",
        "  - Delivery: Supports production web and mobile clients with iterative releases",
        "- Frontend Developer: Built and shipped React interfaces",
        "- Automation: Created internal tooling and scripts",
        "- Focus: Performance, UX, and maintainable code",
      ].join("\n"),
    },
    "about.txt": {
      type: "file",
      content: "I'm a Backend Developer focused on APIs and production services.",
    },
    "skills.txt": {
      type: "file",
      content: [
        "Backend Stack (Summary)",
        "- Language: TypeScript",
        "- Runtime: Bun (dev/build), Node.js (production)",
        "- Framework: Hono (@hono/node-server)",
        "- Data: Sequelize + MySQL/PostgreSQL, Redis, MinIO",
        "- Security: jose, crypto-js, bcryptjs",
        "- Validation/Realtime: Zod, ws",
        "- Integrations: Google APIs, Nodemailer",
        "- Tooling: ESLint, Prettier, Pino, Day.js",
      ].join("\n"),
    },
    "stack.txt": {
      type: "file",
      content: [
        "Core Architecture",
        "- Language: TypeScript",
        "- Runtime: Bun (development/build) and Node.js (production server)",
        "- Web Framework: Hono with @hono/node-server",
        "",
        "Database & Storage",
        "- ORM: Sequelize",
        "- Databases: MySQL (mysql2) and PostgreSQL (pg-hstore)",
        "- Caching/In-Memory: Redis (ioredis)",
        "- Object Storage: MinIO (S3-compatible)",
        "",
        "Security & Authentication",
        "- Cryptography/JWT: jose and crypto-js",
        "- Password Hashing: bcryptjs",
        "",
        "Utilities & Integrations",
        "- Data Validation: Zod",
        "- Real-time: WebSockets (ws)",
        "- External APIs: googleapis",
        "- Email: Nodemailer",
        "- Logging: Pino",
        "- Date Handling: Day.js",
        "- Fuzzy Search: fast-fuzzy",
        "",
        "Tooling",
        "- Formatting/Linting: ESLint, Prettier",
      ].join("\n"),
    },
    "resume.txt": {
      type: "file",
      content: [
        "Resume",
        "- Download PDF: /Kittitat-Santisuttikul-Resume.pdf",
        "- Current Role: Backend Developer (API Engineering) at EnjoyBook",
        "- Focus: API architecture, backend services, integrations, data workflows",
        "- Core Stack: TypeScript, Hono, Node.js, Bun, Sequelize, Redis, MinIO",
      ].join("\n"),
    },
    "contact.txt": {
      type: "file",
      content: [
        "Contact",
        "- Email: kittitat.santisuttikul@gmail.com",
        "- GitHub: https://github.com/KittitatSan",
        "- LinkedIn: https://www.linkedin.com/in/kittitat-santisuttikul/",
      ].join("\n"),
    },
    projects: {
      type: "dir",
      children: {
        "terminal-portfolio.txt": {
          type: "file",
          content: [
            "Terminal Portfolio (Case Study)",
            "Problem:",
            "- Needed a memorable portfolio experience that highlights backend expertise through interaction.",
            "Architecture:",
            "- React + Vite UI with command parser, virtual file system, and guided discovery flow.",
            "Role:",
            "- Designed command UX, implemented state management, autocomplete, analytics, and theming.",
            "Results:",
            "- Clearer navigation, faster discovery of skills/experience, and stronger backend-first positioning.",
          ].join("\n"),
        },
        "personal-news-scraper.txt": {
          type: "file",
          content: [
            "Personal News Scraper (Case Study)",
            "Problem:",
            "- Reading multiple sources daily was slow and repetitive.",
            "Architecture:",
            "- Scheduled collectors + normalization pipeline + summary layer + API access for clients.",
            "Role:",
            "- Built backend ingestion flow, source adapters, dedupe rules, and API delivery.",
            "Results:",
            "- Reduced manual news checking time and improved consistency of consumed updates.",
          ].join("\n"),
        },
        "realtime-dashboard.txt": {
          type: "file",
          content: [
            "Realtime Dashboard (Case Study)",
            "Problem:",
            "- Teams needed live operational visibility without polling delays.",
            "Architecture:",
            "- Event-driven backend + WebSocket stream + alerting and queryable time-series endpoints.",
            "Role:",
            "- Implemented API contracts, WebSocket payload model, and reliability safeguards.",
            "Results:",
            "- Faster operational awareness and quicker issue triage during incidents.",
          ].join("\n"),
        },
      },
    },
  },
};

function getPrompt(pathParts) {
  const path = pathParts.length ? `~/${pathParts.join("/")}` : "~";
  return `guest@portfolio:${path}$`;
}

function resolvePath(pathInput, cwd) {
  const raw = (pathInput ?? "").trim();
  if (!raw) {
    return [...cwd];
  }
  const fromRoot = raw.startsWith("/") || raw.startsWith("~");
  const parts = (fromRoot ? raw.replace(/^~\/?/, "").replace(/^\//, "") : raw)
    .split("/")
    .filter(Boolean);

  const resolved = fromRoot ? [] : [...cwd];
  for (const part of parts) {
    if (part === ".") continue;
    if (part === "..") {
      resolved.pop();
      continue;
    }
    resolved.push(part.toLowerCase());
  }
  return resolved;
}

function getNode(pathParts) {
  let current = FILE_SYSTEM;
  for (const part of pathParts) {
    if (current.type !== "dir") return null;
    current = current.children[part];
    if (!current) return null;
  }
  return current;
}

function longestCommonPrefix(values) {
  if (!values.length) return "";
  let prefix = values[0];
  for (let i = 1; i < values.length; i += 1) {
    while (!values[i].startsWith(prefix) && prefix.length) {
      prefix = prefix.slice(0, -1);
    }
    if (!prefix) break;
  }
  return prefix;
}

function getPathCompletions(command, rawArg, cwd) {
  const arg = rawArg ?? "";
  const treatAsRoot = arg.startsWith("/") || arg.startsWith("~");
  const normalized = treatAsRoot ? arg.replace(/^~\/?/, "").replace(/^\//, "") : arg;
  const segments = normalized.split("/");
  const partial = segments.pop() ?? "";
  const baseParts = resolvePath(segments.join("/"), treatAsRoot ? [] : cwd);
  const baseNode = getNode(baseParts);

  if (!baseNode || baseNode.type !== "dir") return [];

  const entries = Object.entries(baseNode.children).filter(([name, node]) => {
    if (!name.startsWith(partial.toLowerCase())) return false;
    if (command === "cd") return node.type === "dir";
    if (command === "cat") return node.type === "file";
    return true;
  });

  const prefix = treatAsRoot ? "~/" : "";
  const basePrefix = segments.length ? `${segments.join("/")}/` : "";
  return entries
    .map(([name, node]) => `${prefix}${basePrefix}${name}${node.type === "dir" ? "/" : ""}`)
    .sort();
}

function formatTree(node, depth = 0) {
  if (node.type !== "dir") return [];
  const lines = [];
  for (const [name, child] of Object.entries(node.children)) {
    const prefix = "  ".repeat(depth);
    lines.push(`${prefix}${name}${child.type === "dir" ? "/" : ""}`);
    if (child.type === "dir") {
      lines.push(...formatTree(child, depth + 1));
    }
  }
  return lines;
}

function suggestCommand(command) {
  const normalized = command.toLowerCase();
  if (!normalized) return null;

  const prefixMatch = COMMANDS.find((item) => item.startsWith(normalized[0]));
  if (!prefixMatch) return null;

  let best = prefixMatch;
  let bestScore = Infinity;
  for (const candidate of COMMANDS) {
    const len = Math.max(candidate.length, normalized.length);
    let diff = Math.abs(candidate.length - normalized.length);
    for (let i = 0; i < Math.min(candidate.length, normalized.length); i += 1) {
      if (candidate[i] !== normalized[i]) diff += 1;
    }
    const score = diff / len;
    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return bestScore <= 0.6 ? best : null;
}

function getNextActions(command, context = {}) {
  const { lastArg = "", cwd = [] } = context;
  const atRoot = cwd.length === 0;

  switch (command) {
    case "discover":
      return [
        "whoami",
        "experience",
        "skills",
        "cat stack.txt",
        "resume",
        "projects",
        "project terminal",
        "contact",
      ];
    case "help":
      return ["whoami", "experience", "skills", "cat stack.txt", "projects", "contact"];
    case "whoami":
      return ["experience", "skills", "projects", "contact"];
    case "experience":
      return ["skills", "cat experience.txt", "contact", "projects"];
    case "skills":
      return ["cat stack.txt", "resume", "projects", "experience", "contact"];
    case "resume":
      return ["contact", "experience", "skills", "projects"];
    case "projects":
      return ["project terminal", "project news", "project dashboard", "cd projects"];
    case "project":
      return ["projects", "cd projects", "contact"];
    case "cd":
      return ["ls", "pwd", "cd .."];
    case "ls":
      return atRoot ? ["cd projects", "cat stack.txt", "experience"] : ["cat stack.txt", "pwd", "cd .."];
    case "cat":
      if (lastArg.toLowerCase().includes("stack")) return ["skills", "projects", "experience"];
      if (lastArg.toLowerCase().includes("experience")) return ["contact", "skills", "projects"];
      return ["ls", "projects", "help"];
    case "pwd":
      return ["ls", "cd projects", "help"];
    default:
      return ["help", "discover", "skills", "projects"];
  }
}

function renderTextWithLinks(text, isLight) {
  const urlPattern = /(https?:\/\/[^\s]+|\/[^\s]+\.pdf)/gi;
  const lines = text.split("\n");

  return lines.map((line, lineIndex) => {
    const parts = line.split(urlPattern);
    return (
      <span key={`${line}-${lineIndex}`}>
        {parts.map((part, partIndex) => {
          const isUrl = /^https?:\/\//i.test(part);
          const isPdfPath = /^\/[^\s]+\.pdf$/i.test(part);
          if (!isUrl && !isPdfPath) return <span key={`${part}-${partIndex}`}>{part}</span>;
          return (
            <a
              key={`${part}-${partIndex}`}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline underline-offset-2 ${
                isLight
                  ? "decoration-emerald-700/60 text-emerald-900 hover:text-sky-700"
                  : "decoration-emerald-300/60 hover:text-cyan-200"
              }`}
            >
              {part}
            </a>
          );
        })}
        {lineIndex < lines.length - 1 ? <br /> : null}
      </span>
    );
  });
}

function findLastCommandIndex(historyItems) {
  for (let i = historyItems.length - 1; i >= 0; i -= 1) {
    if (historyItems[i].type === "command") return i;
  }
  return -1;
}

function consumeSuggestion(historyItems, sourceIndex, action) {
  if (sourceIndex === null || sourceIndex === undefined) return historyItems;
  if (sourceIndex < 0 || sourceIndex >= historyItems.length) return historyItems;

  return historyItems.filter((item, index) => !(index === sourceIndex && item.type === "suggestions"));
}

function readFromStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeToStorage(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage write failures
  }
}

function trackCommandUsage(command) {
  if (!command) return;
  const current = readFromStorage(STORAGE_KEYS.analytics, {
    totalCommands: 0,
    commandCounts: {},
    discovered: {},
    lastCommandAt: null,
  });

  const next = {
    ...current,
    totalCommands: (current.totalCommands ?? 0) + 1,
    commandCounts: {
      ...(current.commandCounts ?? {}),
      [command]: ((current.commandCounts ?? {})[command] ?? 0) + 1,
    },
    discovered: {
      ...(current.discovered ?? {}),
      [command]: true,
    },
    lastCommandAt: new Date().toISOString(),
  };

  writeToStorage(STORAGE_KEYS.analytics, next);
}

function getMetricsText() {
  const analytics = readFromStorage(STORAGE_KEYS.analytics, {
    totalCommands: 0,
    commandCounts: {},
    discovered: {},
    lastCommandAt: null,
  });

  const topCommands = Object.entries(analytics.commandCounts ?? {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => `- ${name}: ${count}`)
    .join("\n");
  const completionTargets = ["discover", "whoami", "experience", "skills", "projects", "contact", "resume"];
  const completed = completionTargets.filter((item) => analytics.discovered?.[item]).length;
  const lastCommandAt = analytics.lastCommandAt ? new Date(analytics.lastCommandAt).toLocaleString() : "N/A";

  return [
    "Portfolio Engagement Metrics",
    `- Total commands run: ${analytics.totalCommands ?? 0}`,
    `- Discovery progress: ${completed}/${completionTargets.length} key sections visited`,
    `- Last command at: ${lastCommandAt}`,
    "",
    "Top commands:",
    topCommands || "- No command usage yet",
  ].join("\n");
}

export default function Terminal({ isLight = false }) {
  const [history, setHistory] = useState([
    { text: WELCOME_MESSAGE, type: "output" },
    {
      text: "Discover everything: type 'discover' or use the quick buttons below.",
      type: "output",
    },
  ]);
  const [input, setInput] = useState("");
  const [cwd, setCwd] = useState([]);
  const [commandHistory, setCommandHistory] = useState(() =>
    readFromStorage(STORAGE_KEYS.commandHistory, [])
  );
  const [historyIndex, setHistoryIndex] = useState(null);
  const [pendingScrollCommandIndex, setPendingScrollCommandIndex] = useState(null);
  const containerRef = useRef(null);
  const commandRefs = useRef({});
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    writeToStorage(STORAGE_KEYS.commandHistory, commandHistory.slice(-200));
  }, [commandHistory]);

  useEffect(() => {
    if (pendingScrollCommandIndex === null) return;
    const commandNode = commandRefs.current[pendingScrollCommandIndex];
    if (!commandNode) return;
    commandNode.scrollIntoView({ behavior: "smooth", block: "start" });
    setPendingScrollCommandIndex(null);
  }, [history, pendingScrollCommandIndex]);

  const runCommand = (rawInput, baseHistory = history) => {
    const commandLine = rawInput.trim();
    if (!commandLine) {
      return baseHistory;
    }

    const [commandRaw, ...argParts] = commandLine.split(/\s+/);
    const command = (ALIASES[commandRaw.toLowerCase()] ?? commandRaw).toLowerCase();
    const arg = argParts.join(" ");
    trackCommandUsage(command);
    const prompt = getPrompt(cwd);
    const divider = baseHistory.length ? [{ text: "", type: "separator" }] : [];
    let nextHistory = [...baseHistory, ...divider, { text: `${prompt} ${commandLine}`, type: "command" }];

    let suggestedActions = [];

    switch (command) {
      case "discover":
        nextHistory.push({
          text: [
            "Portfolio Discovery Path",
            "1) whoami        -> role summary",
            "2) experience    -> current work + links",
            "3) skills        -> backend stack summary",
            "4) cat stack.txt -> full technical breakdown",
            "5) resume        -> downloadable resume + summary",
            "6) projects      -> project list",
            "7) project <name> -> project details (terminal/news/dashboard)",
            "8) contact       -> contact channels",
          ].join("\n"),
          type: "output",
        });
        suggestedActions = getNextActions("discover", { cwd });
        break;
      case "help":
        nextHistory.push({
          text: [
            "Available commands:",
            "- discover / start : Guided tour of the portfolio",
            "- help / h / ? : Show this menu",
            "- whoami : Learn about me",
            "- projects : View project highlights",
            "- project <name> : Open a project quickly",
            "- resume / cv : Resume summary + download link",
            "- metrics / stats : Portfolio engagement analytics",
            "- skills : Show technology stack",
            "- experience : Show experience summary",
            "- contact : Show contact details",
            "- tree [path] : Print directory tree",
            "- ls [path] : List files and directories",
            "- cd [path] : Change directory",
            "- pwd : Print current path",
            "- cat <file> : Read a file",
            "- clear : Clear the terminal",
            "",
            "Shortcuts:",
            "- TAB: autocomplete commands/files",
            "- Up/Down: command history",
            "- Ctrl+L: clear terminal quickly",
            "- Esc: focus input",
          ].join("\n"),
          type: "output",
        });
        suggestedActions = getNextActions("help", { cwd });
        break;
      case "whoami":
        nextHistory.push({ text: "I'm a Backend Developer focused on APIs and production systems.", type: "output" });
        suggestedActions = getNextActions("whoami", { cwd });
        break;
      case "projects":
        nextHistory.push({
          text: [
            "Featured Projects",
            "- Terminal Portfolio",
            "- Personal News Scraper",
            "- Realtime Dashboard",
            "",
            "Tip: run `cd projects` then `ls` and `cat <file>` for details.",
          ].join("\n"),
          type: "output",
        });
        suggestedActions = getNextActions("projects", { cwd });
        break;
      case "project": {
        const key = arg.toLowerCase();
        if (!key) {
          nextHistory.push({
            text: "Usage: project <terminal|news|dashboard>",
            type: "error",
          });
          suggestedActions = ["projects", "project terminal", "project news"];
          break;
        }

        const matchEntry =
          Object.entries(PROJECT_FILES).find(([alias]) => alias === key) ||
          Object.entries(PROJECT_FILES).find(([alias]) => alias.startsWith(key));
        if (!matchEntry) {
          nextHistory.push({
            text: "Unknown project. Use: terminal, news, dashboard",
            type: "error",
          });
          suggestedActions = ["projects", "project terminal", "project news", "project dashboard"];
          break;
        }

        const [, fileName] = matchEntry;
        const node = getNode(["projects", fileName]);
        nextHistory.push({ text: node?.content ?? "Project file missing.", type: "output" });
        suggestedActions = getNextActions("project", { cwd });
        break;
      }
      case "resume":
        nextHistory.push({
          text: getNode(["resume.txt"])?.content ?? "resume.txt missing",
          type: "output",
        });
        suggestedActions = getNextActions("resume", { cwd });
        break;
      case "metrics":
        nextHistory.push({
          text: getMetricsText(),
          type: "output",
        });
        suggestedActions = ["discover", "projects", "contact"];
        break;
      case "skills":
        nextHistory.push({
          text: getNode(["skills.txt"])?.content ?? "skills.txt missing",
          type: "output",
        });
        suggestedActions = getNextActions("skills", { cwd });
        break;
      case "experience":
        nextHistory.push({
          text: getNode(["experience.txt"])?.content ?? "experience.txt missing",
          type: "output",
        });
        suggestedActions = getNextActions("experience", { cwd });
        break;
      case "contact":
        nextHistory.push({
          text: getNode(["contact.txt"])?.content ?? "contact.txt missing",
          type: "output",
        });
        suggestedActions = ["whoami", "experience", "projects"];
        break;
      case "tree": {
        const targetPath = resolvePath(arg || ".", cwd);
        const targetNode = getNode(targetPath);
        if (!targetNode || targetNode.type !== "dir") {
          nextHistory.push({ text: `No such directory: ${arg || "."}`, type: "error" });
          suggestedActions = ["ls", "pwd", "help"];
          break;
        }
        const treeLines = formatTree(targetNode);
        nextHistory.push({ text: treeLines.length ? treeLines.join("\n") : "(empty)", type: "output" });
        suggestedActions = ["ls", "cd projects", "help"];
        break;
      }
      case "ls": {
        const targetPath = resolvePath(arg || ".", cwd);
        const targetNode = getNode(targetPath);
        if (!targetNode) {
          nextHistory.push({ text: `No such file or directory: ${arg || "."}`, type: "error" });
          suggestedActions = ["ls", "pwd", "help"];
          break;
        }
        if (targetNode.type === "file") {
          nextHistory.push({ text: arg || ".", type: "output" });
          break;
        }
        const entries = Object.entries(targetNode.children).map(([name, node]) =>
          node.type === "dir" ? `${name}/` : name
        );
        nextHistory.push({ text: entries.length ? entries.join("  ") : "(empty)", type: "output" });
        suggestedActions = getNextActions("ls", { cwd });
        break;
      }
      case "cd": {
        const targetPath = resolvePath(arg || "~", cwd);
        const targetNode = getNode(targetPath);
        if (!targetNode || targetNode.type !== "dir") {
          nextHistory.push({ text: `No such directory: ${arg || "~"}`, type: "error" });
          suggestedActions = ["ls", "pwd", "help"];
          break;
        }
        setCwd(targetPath);
        suggestedActions = getNextActions("cd", { cwd: targetPath });
        break;
      }
      case "pwd": {
        nextHistory.push({
          text: cwd.length ? `~/${cwd.join("/")}` : "~",
          type: "output",
        });
        suggestedActions = getNextActions("pwd", { cwd });
        break;
      }
      case "cat": {
        if (!arg) {
          nextHistory.push({ text: "Usage: cat <file>", type: "error" });
          suggestedActions = ["ls", "cat stack.txt", "help"];
          break;
        }
        const targetPath = resolvePath(arg, cwd);
        const targetNode = getNode(targetPath);
        if (!targetNode) {
          nextHistory.push({ text: `No such file: ${arg}`, type: "error" });
          suggestedActions = ["ls", "pwd", "help"];
          break;
        }
        if (targetNode.type !== "file") {
          nextHistory.push({ text: `${arg}: is a directory`, type: "error" });
          suggestedActions = ["ls", "cd ..", "help"];
          break;
        }
        nextHistory.push({ text: targetNode.content, type: "output" });
        suggestedActions = getNextActions("cat", { cwd, lastArg: arg });
        break;
      }
      case "clear":
        nextHistory = [];
        suggestedActions = [];
        break;
      default:
        {
          const suggestion = suggestCommand(command);
          const suffix = suggestion ? ` Did you mean '${suggestion}'?` : "";
          nextHistory.push({
            text: `Command not found: ${command}.${suffix} Type 'help' for a list of commands.`,
            type: "error",
          });
          suggestedActions = suggestion ? [suggestion, "help", "skills"] : ["help", "skills", "projects"];
        }
    }

    if (suggestedActions.length) {
      nextHistory.push({
        type: "suggestions",
        text: "Try next:",
        actions: [...new Set(suggestedActions)].slice(0, 8),
      });
    }

    return nextHistory;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const commandLine = input.trim();
    if (!commandLine) return;

    const nextHistory = runCommand(input);
    const commandIndex = findLastCommandIndex(nextHistory);
    setCommandHistory((prev) => [...prev, commandLine]);
    setHistoryIndex(null);
    setHistory(nextHistory);
    if (commandIndex >= 0) setPendingScrollCommandIndex(commandIndex);
    setInput("");
  };

  const runQuickAction = (command, sourceIndex = null) => {
    const baseHistory = consumeSuggestion(history, sourceIndex, command);
    const nextHistory = runCommand(command, baseHistory);
    const commandIndex = findLastCommandIndex(nextHistory);
    setCommandHistory((prev) => [...prev, command]);
    setHistoryIndex(null);
    setHistory(nextHistory);
    if (commandIndex >= 0) setPendingScrollCommandIndex(commandIndex);
    setInput("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      inputRef.current?.focus();
      return;
    }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
      event.preventDefault();
      trackCommandUsage("clear");
      setHistory([]);
      setInput("");
      setHistoryIndex(null);
      return;
    }

    if (event.key === "ArrowUp") {
      if (!commandHistory.length) return;
      event.preventDefault();
      const nextIndex = historyIndex === null ? commandHistory.length - 1 : Math.max(historyIndex - 1, 0);
      setHistoryIndex(nextIndex);
      setInput(commandHistory[nextIndex]);
      return;
    }

    if (event.key === "ArrowDown") {
      if (!commandHistory.length || historyIndex === null) return;
      event.preventDefault();
      const nextIndex = historyIndex + 1;
      if (nextIndex >= commandHistory.length) {
        setHistoryIndex(null);
        setInput("");
        return;
      }
      setHistoryIndex(nextIndex);
      setInput(commandHistory[nextIndex]);
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      const raw = input;
      if (!raw.trim()) return;

      const hasArgZone = /\s$/.test(raw);
      const parts = raw.trimStart().split(/\s+/);
      const command = parts[0] ?? "";
      const argParts = parts.slice(1);
      if (hasArgZone) argParts.push("");
      if (argParts.length === 0) {
        const cmd = command.toLowerCase();
        if (["ls", "cd", "cat"].includes(cmd) && command === cmd) {
          const matches = getPathCompletions(cmd, "", cwd);
          if (matches.length === 1) {
            const completed = `${cmd} ${matches[0]}`;
            if (cmd === "cd" && matches[0].endsWith("/")) {
              setInput(completed);
            } else {
              setInput(`${completed} `);
            }
          } else if (matches.length > 1) {
            setInput(`${cmd} `);
            setHistory((prev) => [...prev, { text: matches.join("  "), type: "output" }]);
          } else {
            setInput(`${cmd} `);
          }
          return;
        }

        const matches = COMMANDS.filter((item) => item.startsWith(command.toLowerCase()));
        if (matches.length === 1) {
          setInput(`${matches[0]} `);
        } else if (matches.length > 1) {
          const common = longestCommonPrefix(matches);
          if (common.length > command.length) {
            setInput(common);
          } else {
            setHistory((prev) => [...prev, { text: matches.join("  "), type: "output" }]);
          }
        }
        return;
      }

      const cmd = command.toLowerCase();
      if (!["ls", "cd", "cat"].includes(cmd)) return;

      const rawArg = argParts.join(" ");
      const matches = getPathCompletions(cmd, rawArg, cwd);
      if (matches.length === 1) {
        const completed = `${cmd} ${matches[0]}`;
        if (cmd === "cat" && !matches[0].endsWith("/")) {
          setInput(`${completed} `);
        } else if (cmd === "cd" && matches[0].endsWith("/")) {
          setInput(completed);
        } else {
          setInput(`${completed} `);
        }
      } else if (matches.length > 1) {
        const currentToken = rawArg.trim();
        const common = longestCommonPrefix(matches);
        if (common.length > currentToken.length) {
          setInput(`${cmd} ${common}`);
        } else {
          setHistory((prev) => [...prev, { text: matches.join("  "), type: "output" }]);
        }
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className={`terminal-screen h-full overflow-y-auto p-4 sm:p-6 ${isLight ? "text-emerald-900" : "text-emerald-100"}`}
      onClick={() => inputRef.current?.focus()}
      role="application"
      aria-label="Interactive portfolio terminal"
    >
      <div className={`mb-4 flex flex-wrap gap-2 border-b pb-3 ${isLight ? "border-emerald-800/20" : "border-emerald-300/20"}`}>
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action}
            type="button"
            onClick={() => runQuickAction(action)}
            className={`rounded-md border px-3 py-1.5 font-terminal text-sm transition ${
              isLight
                ? "border-emerald-800/25 bg-emerald-100/80 text-emerald-900 hover:bg-emerald-200/80"
                : "border-emerald-200/35 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-400/25"
            }`}
          >
            {action}
          </button>
        ))}
      </div>

      <div className="space-y-2 font-terminal text-base leading-8 sm:text-lg">
        {history.map((line, index) => (
          <div
            key={`${line.type}-${index}`}
            ref={(node) => {
              if (line.type === "command" && node) {
                commandRefs.current[index] = node;
              }
            }}
            className={`whitespace-pre-wrap ${
              line.type === "separator"
                ? isLight
                  ? "my-3 border-t border-emerald-800/15 pt-1"
                  : "my-3 border-t border-emerald-300/15 pt-1"
                : line.type === "suggestions"
                  ? "rounded-md border border-sky-500/25 bg-sky-500/10 px-3 py-2"
                : line.type === "error"
                  ? isLight
                    ? "text-rose-700"
                    : "text-rose-200"
                  : line.type === "command"
                    ? isLight
                      ? "rounded-md border border-emerald-800/25 bg-emerald-100/80 px-3 py-1.5 text-emerald-950"
                      : "rounded-md border border-emerald-200/25 bg-emerald-400/10 px-3 py-1.5 text-emerald-50"
                    : isLight
                      ? "pl-1 text-emerald-900/95"
                      : "pl-1 text-emerald-100/95"
            }`}
          >
            {line.type === "separator" ? null : line.type === "suggestions" ? (
              <div className="space-y-2">
                <p className={isLight ? "text-sky-900/85" : "text-cyan-100/90"}>{line.text}</p>
                <div className="flex flex-wrap gap-2">
                  {(line.actions ?? []).map((action) => (
                    <button
                      key={`${action}-${index}`}
                      type="button"
                      onClick={() => runQuickAction(action, index)}
                      className={`rounded-md border px-2.5 py-1 font-terminal text-xs transition ${
                        isLight
                          ? "border-sky-800/30 bg-sky-100/70 text-sky-900 hover:bg-sky-200/80"
                          : "border-cyan-200/35 bg-cyan-500/15 text-cyan-100 hover:bg-cyan-400/25"
                      }`}
                    >
                      {action}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              renderTextWithLinks(line.text, isLight)
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className={`mt-4 flex items-center border-t pt-4 font-terminal text-base sm:text-lg ${
          isLight ? "border-emerald-800/20" : "border-emerald-300/20"
        }`}
      >
        <span className={`mr-2 shrink-0 ${isLight ? "text-emerald-900" : "text-emerald-100"}`}>{getPrompt(cwd)}</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(event) => {
            setInput(event.target.value);
            if (historyIndex !== null) setHistoryIndex(null);
          }}
          onKeyDown={handleKeyDown}
          className={`caret-glow w-full bg-transparent outline-none ${
            isLight ? "text-emerald-950 placeholder:text-emerald-900/50" : "text-emerald-50 placeholder:text-emerald-200/60"
          }`}
          spellCheck={false}
          autoComplete="off"
          aria-label="Terminal input"
          placeholder="Type a command..."
        />
      </form>
    </div>
  );
}
