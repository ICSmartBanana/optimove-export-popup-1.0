// Supports: [%...%]  %%...%%  ##...##
// Normalizes everything to: [%...%]

const DEFAULT_TRANSFORM = "TRANS";

export interface AllowedSets {
  keys: Set<string>;
  transforms: Set<string>;
  functions: Set<string>;
}

type ReplaceLog = {
  raw: string;
  inner: string;
  decision: "REPLACED" | "SKIPPED";
  reason:
    | "function-token"
    | "key-default-transform"
    | "transform+key"
    | "unknown-function"
    | "unknown-key"
    | "unknown-transform"
    | "empty-inner";
  output?: string;
  offset: number;
};

// 3 styles in one regex, with named groups:
const PLACEHOLDER_REGEX =
  /\[\%(?<inner_bracket>[^%]+)\%\]|%%(?<inner_percent>[A-Z0-9_:-]+)%%|##(?<inner_hash>[A-Z0-9_:-]+)##/g;

export function replacePlaceholdersWithOptimove(
  html: string,
  allowed: AllowedSets,
  opts: { logFirstN?: number; dryRun?: boolean } = {}
): { html: string; unmatched: string[]; replaced: string[]; logs: ReplaceLog[]; summary: string } {
  const { logFirstN = 200, dryRun = false } = opts;

  const unmatched = new Set<string>();
  const replaced = new Set<string>();
  const logs: ReplaceLog[] = [];
  let logged = 0;

  const out = html.replace(
    PLACEHOLDER_REGEX,
    // NOTE: callback signature → (match, p1, p2, p3, offset, input, groups)
    (full, _g1, _g2, _g3, offset: number, _input: string, groups?: Record<string, string>) => {
      const inner =
        groups?.inner_bracket ||
        groups?.inner_percent ||
        groups?.inner_hash ||
        // fallback: strip wrapper if groups missing (defensive)
        full.replace(/^\[\%|\%\]$|^%%|%%$|^##|##$/g, "");

      const trimmed = inner.trim();
      if (!trimmed) {
        pushLog("SKIPPED", "empty-inner");
        return full;
      }

      // Case A: no colon → treat as function OR key(with default transform)
      if (!trimmed.includes(":")) {
        const token = trimmed.toUpperCase();

        if (allowed.functions.has(token)) {
          const output = `[%${token}%]`;
          pushLog("REPLACED", "function-token", output);
          replaced.add(token);
          return dryRun ? full : output;
        }

        if (allowed.keys.has(token)) {
          const output = `[%${DEFAULT_TRANSFORM}:${token}%]`;
          pushLog("REPLACED", "key-default-transform", output);
          replaced.add(token);
          return dryRun ? full : output;
        }

        unmatched.add(trimmed);
        pushLog("SKIPPED", "unknown-function");
        return full;
      }

      // Case B: has colon → TRANSFORM:KEY  (allow colons inside key)
      const [head, ...rest] = trimmed.split(":");
      const transform = head.toUpperCase().trim();
      const key = rest.join(":").trim().toUpperCase();

      if (allowed.transforms.has(transform) && allowed.keys.has(key)) {
        const output = `[%${transform}:${key}%]`;
        pushLog("REPLACED", "transform+key", output);
        replaced.add(`${transform}:${key}`);
        return dryRun ? full : output;
      }

      // Detailed skip reasons
      if (!allowed.transforms.has(transform) && !allowed.keys.has(key)) {
        unmatched.add(trimmed);
        pushLog("SKIPPED", "unknown-transform");
        return full;
      }
      if (!allowed.transforms.has(transform)) {
        unmatched.add(trimmed);
        pushLog("SKIPPED", "unknown-transform");
        return full;
      }
      // transform ok, key not allowed
      unmatched.add(trimmed);
      pushLog("SKIPPED", "unknown-key");
      return full;

      function pushLog(
        decision: ReplaceLog["decision"],
        reason: ReplaceLog["reason"],
        output?: string
      ) {
        if (logged++ < logFirstN) {
          logs.push({ raw: full, inner: trimmed, decision, reason, output, offset });
        }
      }
    }
  );

  const summary = `Optimove replace summary: replaced=${replaced.size}, unmatched=${unmatched.size}, totalLogged=${logs.length}`;

  // Pretty console logs
  try {
    console.groupCollapsed(`[optimove] ${summary}`);
    console.info("[optimove] allowed sizes:", {
      keys: allowed.keys.size,
      transforms: allowed.transforms.size,
      functions: allowed.functions.size,
    });
    console.table(
      logs.map(l => ({
        offset: l.offset,
        raw: l.raw,
        inner: l.inner,
        decision: l.decision,
        reason: l.reason,
        output: l.output ?? "",
      }))
    );
    if (unmatched.size) console.warn("[optimove] unmatched:", [...unmatched].slice(0, 100));
    if (replaced.size) console.log("[optimove] replaced:", [...replaced].slice(0, 100));
    console.groupEnd();
  } catch { /* no-op */ }

  return { html: out, unmatched: [...unmatched], replaced: [...replaced], logs, summary };
}
