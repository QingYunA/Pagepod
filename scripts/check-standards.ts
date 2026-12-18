/**
 * Static Standards & Anti-Slop Linter
 * Enforces engineering and aesthetic rules defined in AGENTS.md.
 * Run with: bun run scripts/check-standards.ts
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

// Auto-heal missing node_modules in Git Worktree environments (ADR-Worktree Discipline)
function autoHealWorktreeNodeModules() {
  const localNodeModules = path.resolve(process.cwd(), "node_modules");
  if (fs.existsSync(localNodeModules)) {
    return;
  }

  try {
    const gitCommonDir = execSync("git rev-parse --git-common-dir", {
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "ignore"],
    }).trim();

    if (gitCommonDir) {
      const mainRepoRoot = path.resolve(process.cwd(), gitCommonDir, "..");
      const mainNodeModules = path.join(mainRepoRoot, "node_modules");
      if (fs.existsSync(mainNodeModules) && mainNodeModules !== localNodeModules) {
        fs.symlinkSync(mainNodeModules, localNodeModules, "junction");
        console.log(`[Auto-Heal] Successfully symlinked missing node_modules from: ${mainNodeModules}`);
        return;
      }
    }
  } catch {
    // Fallback if git rev-parse fails
  }

  const fallback = "/Users/mac/cyq/Code/开源/html-manager/node_modules";
  if (fs.existsSync(fallback) && fallback !== localNodeModules) {
    try {
      fs.symlinkSync(fallback, localNodeModules, "junction");
      console.log(`[Auto-Heal] Successfully symlinked missing node_modules from fallback: ${fallback}`);
    } catch {
      // Ignore
    }
  }
}

autoHealWorktreeNodeModules();

interface Violation {
  file: string;
  line: number;
  rule: string;
  match: string;
  message: string;
}

const violations: Violation[] = [];

const SRC_DIR = path.resolve(process.cwd(), "src");

interface ForbiddenSlopRule {
  label: string;
  pattern: RegExp | string;
  message: string;
}

// 1. Anti-Slop banned keywords (AGENTS.md Section 1.4)
const FORBIDDEN_SLOP_WORDS: ForbiddenSlopRule[] = [
  { pattern: /\bVIP\b/i, label: "VIP", message: "Banned casino/VIP slop word: 'VIP'. Use 'PRO', '权益' or '功能' instead." },
  { pattern: "尊享", label: "尊享", message: "Banned casino/VIP slop word: '尊享'. Use '权益' or '功能' instead." },
  { pattern: "特权", label: "特权", message: "Banned casino/VIP slop word: '特权'. Use '权益' or '功能' instead." },
  { pattern: "自由扩容", label: "自由扩容", message: "Banned exaggerated claim: '自由扩容'. Use specific quota numbers." },
  { pattern: "神级", label: "神级", message: "Banned exaggerated slang: '神级'." },
  { pattern: "无敌", label: "无敌", message: "Banned exaggerated slang: '无敌'." },
];

// 2. Anti-Pattern banned Tailwind aesthetic classes (AGENTS.md Section 1.1)
const FORBIDDEN_TAILWIND_PATTERNS = [
  {
    regex: /\bblur-3xl\s+bg-[a-z]+-[0-9]+\/[0-9]+\b/,
    message: "Banned diffuse glow/blob (AGENTS.md 1.1: 严禁弥散光斑与背景光晕).",
  },
  {
    regex: /\bbg-gradient-to-r\s+from-(amber|sky|indigo|emerald|rose|purple)-[0-9]+/,
    message: "Banned chromatic background gradient in UI components (AGENTS.md 1.1/1.4). Use Zinc monochrome.",
  },
  {
    regex: /\bshadow-2xl\s+rounded-3xl\b/,
    message: "Banned heavy shadow and oversized radius (AGENTS.md 1.1: 严禁臃肿大圆角与厚重阴影).",
  },
  {
    regex: /\btext-muted-foreground\/[0-9]+\b/,
    message: "Banned translucent muted text (below 4.5:1 contrast). Use text-muted-foreground.",
  },
];

function scanFile(filePath: string) {
  const relPath = path.relative(process.cwd(), filePath);
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;

    // Check anti-slop vocabulary
    for (const slop of FORBIDDEN_SLOP_WORDS) {
      let matchedText: string | null = null;
      if (typeof slop.pattern === "string") {
        if (lineText.includes(slop.pattern)) {
          matchedText = slop.pattern;
        }
      } else {
        const m = lineText.match(slop.pattern);
        if (m) {
          matchedText = m[0];
        }
      }

      if (matchedText) {
        violations.push({
          file: relPath,
          line: lineNum,
          rule: "AGENTS.md 1.4 (Anti-Slop & Editorial Voice)",
          match: matchedText,
          message: slop.message,
        });
      }
    }

    // Check banned tailwind anti-patterns in TSX/JSX
    if (filePath.endsWith(".tsx") || filePath.endsWith(".jsx")) {
      for (const pattern of FORBIDDEN_TAILWIND_PATTERNS) {
        const match = lineText.match(pattern.regex);
        if (match) {
          violations.push({
            file: relPath,
            line: lineNum,
            rule: "AGENTS.md 1.1 (Anti-Patterns / Monochrome Zinc)",
            match: match[0],
            message: pattern.message,
          });
        }
      }

      // Check hardcoded Chinese in UI components (AGENTS.md 1.4: Bilingual Internationalization Invariant)
      const isCoreUiFile =
        relPath.includes("src/app/p/") ||
        relPath.includes("src/components/hover-sandbox-preview.tsx") ||
        relPath.includes("src/components/static-project-poster.tsx") ||
        relPath.includes("src/components/theme-toggle.tsx") ||
        relPath.includes("src/components/home-header.tsx") ||
        relPath.includes("src/components/user-dropdown.tsx") ||
        relPath.includes("src/components/showcase-gallery.tsx") ||
        relPath.includes("src/components/public-risk-dialog.tsx") ||
        relPath.includes("src/app/workspace/upload/") ||
        relPath.includes("src/app/workspace/projects/") ||
        relPath.includes("src/app/workspace/settings/") ||
        relPath.includes("src/app/workspace/admin-table.tsx") ||
        relPath.includes("src/app/workspace/move-folder-dialog.tsx") ||
        relPath.includes("src/app/workspace/workspace-folder-tree.tsx");

      if (isCoreUiFile && /[\u4e00-\u9fa5]/.test(lineText)) {
        const cleanLine = lineText.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, "").trim();
        const hasI18nProtection =
          cleanLine.includes("locale") ||
          cleanLine.includes("isZh") ||
          cleanLine.includes("activeLocale") ||
          cleanLine.includes("languageZh") ||
          cleanLine.includes("nameZh") ||
          cleanLine.includes("descZh") ||
          cleanLine.includes("badgeZh") ||
          cleanLine.includes(" / "); // Bilingual slash pattern in Server Component error pages

        // A. Hardcoded logical fallback: || "中文"
        const fallbackMatch = cleanLine.match(/\|\|\s*["'`][^"'`]*[\u4e00-\u9fa5]+[^"'`]*["'`]/);
        if (fallbackMatch && !hasI18nProtection) {
          violations.push({
            file: relPath,
            line: lineNum,
            rule: "AGENTS.md 1.4 (Bilingual Internationalization / No Chinese Fallback)",
            match: fallbackMatch[0],
            message: `Hardcoded Chinese fallback '${fallbackMatch[0]}' detected in UI component. Must dynamically provide English string via translations.ts.`,
          });
        }

        // B. Hardcoded HTML accessibility/tooltip attributes: title="..." or aria-label="..."
        const attrMatch = cleanLine.match(/(title|aria-label)\s*=\s*["'`][^"'`]*[\u4e00-\u9fa5]+[^"'`]*["'`]/);
        if (attrMatch && !hasI18nProtection) {
          violations.push({
            file: relPath,
            line: lineNum,
            rule: "AGENTS.md 1.4 (Bilingual Internationalization / No Hardcoded Tooltip/Aria)",
            match: attrMatch[0],
            message: `Hardcoded Chinese attribute '${attrMatch[0]}' detected in UI component. Must use localized string from translations.ts or dynamic locale condition.`,
          });
        }

        // C. Hardcoded standalone Chinese text in JSX tags: <span>中文</span> or >中文<
        const jsxTextMatch = cleanLine.match(/<[A-Za-z0-9_.]+\b[^>]*>[^<]*[\u4e00-\u9fa5]+[^<]*<\/[A-Za-z0-9_.]+>/);
        if (jsxTextMatch && !hasI18nProtection) {
          violations.push({
            file: relPath,
            line: lineNum,
            rule: "AGENTS.md 1.4 (Bilingual Internationalization / No Hardcoded JSX Text)",
            match: jsxTextMatch[0],
            message: `Hardcoded Chinese JSX text '${jsxTextMatch[0]}' detected in UI component. Must be wrapped with t.runner / t.gallery or conditional on locale.`,
          });
        }
      }

      // Check banned emoji icons in UI code (AGENTS.md 1.1)
      const cleanLine = lineText.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, "");
      const emojiMatch = cleanLine.match(/[\u{1F300}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u);
      if (emojiMatch) {
        violations.push({
          file: relPath,
          line: lineNum,
          rule: "AGENTS.md 1.1 (Anti-Patterns / No Emojis in UI)",
          match: emojiMatch[0],
          message: `Banned emoji '${emojiMatch[0]}' detected in UI component. AGENTS.md strictly forbids emoji icons; use lucide-react line icons instead.`,
        });
      }

      // Check banned sub-12px micro-text in UI components (AGENTS.md 1.2 & ADR-0008)
      const customPxMatch = lineText.match(/\btext-\[([0-9]+(?:\.[0-9]+)?)px\]/);
      if (customPxMatch) {
        const px = parseFloat(customPxMatch[1]);
        if (px < 12) {
          violations.push({
            file: relPath,
            line: lineNum,
            rule: "AGENTS.md 1.2 & ADR-0008 (Absolute 12px Typography Floor)",
            match: customPxMatch[0],
            message: `Banned sub-12px font size '${customPxMatch[0]}' (${px}px) detected. Standard minimum is 12px (text-xs).`,
          });
        }
      }
    }
  });

  // Whole-file multi-line checks for all files
  const conflictMatch = content.match(/^(<{7}|={7}|>{7})(\s|$)/m);
  if (conflictMatch && conflictMatch.index !== undefined) {
    const lineNum = content.slice(0, conflictMatch.index).split("\n").length;
    violations.push({
      file: relPath,
      line: lineNum,
      rule: "Git Hygiene & Integrity (Unresolved Conflict Marker)",
      match: conflictMatch[0].trim(),
      message: "Stray git merge conflict marker detected. Clean up unresolved conflict artifacts.",
    });
  }

  // Whole-file multi-line checks for TSX/JSX
  if (filePath.endsWith(".tsx") || filePath.endsWith(".jsx")) {
    // 3. Check illegal nested interactive elements: <button> containing <Link> or <a>
    const buttonRegex = /<button\b[^>]*>([\s\S]*?)<\/button>/g;
    let buttonMatch: RegExpExecArray | null;
    while ((buttonMatch = buttonRegex.exec(content)) !== null) {
      const inner = buttonMatch[1];
      if (/<(Link|a)\b[^>]*>/.test(inner)) {
        const lineNum = content.slice(0, buttonMatch.index).split("\n").length;
        violations.push({
          file: relPath,
          line: lineNum,
          rule: "AGENTS.md 1.2 (Card-Level Full Navigation Invariant & DOM Nesting)",
          match: buttonMatch[0].slice(0, 100).replace(/\s+/g, " ") + "...",
          message: "Illegal nested interactive control: <button> contains <Link> or <a>, which traps clicks and violates HTML specification.",
        });
      }
    }

    // 4. Check native internal <a href="/..."> links (must use Next.js <Link>)
    const internalLinkRegex = /<a\b[^>]*\bhref=["']\/([a-zA-Z0-9_\-\/]+)["'][^>]*>/g;
    let linkMatch: RegExpExecArray | null;
    while ((linkMatch = internalLinkRegex.exec(content)) !== null) {
      const matchStr = linkMatch[0];
      if (matchStr.includes("/raw/")) continue;
      const lineNum = content.slice(0, linkMatch.index).split("\n").length;
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "Next.js SPA Navigation Invariant (<Link> over <a>)",
        match: matchStr.slice(0, 80),
        message: "Native <a> tag used for internal route. Use Next.js <Link> to ensure smooth client-side SPA navigation.",
      });
    }
  }

  // 4. Check Static ISR in Marketing Server Components: no searchParams allowed in page.tsx
  const isMarketingPage = relPath.replace(/\\/g, "/").includes("src/app/(marketing)") && relPath.endsWith("page.tsx");
  if (isMarketingPage) {
    const searchParamsMatch = content.match(/\bsearchParams\b/);
    if (searchParamsMatch && searchParamsMatch.index !== undefined) {
      const lineNum = content.slice(0, searchParamsMatch.index).split("\n").length;
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "AGENTS.md 2.9 (Static ISR & Zero Cold-Start DDL Invariant)",
        match: "searchParams",
        message: "Public marketing page Server Component must NOT consume searchParams directly as it de-opts page to dynamic SSR. Offload to Client Component.",
      });
    }
  }

  // 5. Check Cold-Start Zero DDL: ensurePostgresTables() must not be called in request paths
  const isRequestPath = relPath.replace(/\\/g, "/").startsWith("src/app") || relPath.replace(/\\/g, "/").startsWith("src/lib/services");
  if (isRequestPath) {
    const ddlMatch = content.match(/\bensurePostgresTables\s*\(/);
    if (ddlMatch && ddlMatch.index !== undefined) {
      const lineNum = content.slice(0, ddlMatch.index).split("\n").length;
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "AGENTS.md 2.9 (Cold-Start Zero DDL Invariant)",
        match: "ensurePostgresTables()",
        message: "Direct call to ensurePostgresTables() detected in runtime request path. DDL must be gated in withTableFallback or migrations.",
      });
    }
  }

  // 6. Check Zero Synchronous Headless Invariant: renderProjectScreenshot must not be directly invoked in project-service.ts
  if (relPath.replace(/\\/g, "/") === "src/lib/services/project-service.ts") {
    const syncScreenshotMatch = content.match(/\brenderProjectScreenshot\s*\(/);
    if (syncScreenshotMatch && syncScreenshotMatch.index !== undefined) {
      const lineNum = content.slice(0, syncScreenshotMatch.index).split("\n").length;
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "AGENTS.md 2.12 (Zero Synchronous Headless Invariant)",
        match: "renderProjectScreenshot()",
        message: "Synchronous call to renderProjectScreenshot() in service mutation path. Headless capture must be decoupled to after(runCapture) or background queues to ensure sub-50ms instant link generation.",
      });
    }
  }
}

function walkDir(dir: string) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(fullPath);
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      scanFile(fullPath);
    }
  }
}

console.log("Running AGENTS.md Standards & Anti-Slop Check on src/...");
walkDir(SRC_DIR);

if (violations.length === 0) {
  console.log("✓ All standards checks passed! Codebase fully adheres to AGENTS.md.\n");
  process.exit(0);
} else {
  console.error(`\n✗ Found ${violations.length} violations of AGENTS.md:\n`);
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line}`);
    console.error(`    Rule:    ${v.rule}`);
    console.error(`    Match:   "${v.match}"`);
    console.error(`    Message: ${v.message}\n`);
  }
  process.exit(1);
}
