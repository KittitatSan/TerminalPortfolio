export function parseCommandLine(rawInput, aliases = {}) {
  const commandLine = (rawInput ?? "").trim();
  if (!commandLine) {
    return { commandLine: "", commandRaw: "", command: "", arg: "" };
  }

  const [commandRaw, ...argParts] = commandLine.split(/\s+/);
  const mapped = aliases[commandRaw.toLowerCase()] ?? commandRaw;
  return {
    commandLine,
    commandRaw,
    command: mapped.toLowerCase(),
    arg: argParts.join(" "),
  };
}

export function resolvePath(pathInput, cwd) {
  const raw = (pathInput ?? "").trim();
  if (!raw) return [...cwd];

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

export function longestCommonPrefix(values) {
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
