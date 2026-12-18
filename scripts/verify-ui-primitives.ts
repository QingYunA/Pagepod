import fs from "node:fs";
import path from "node:path";

let passed = 0;
let failed = 0;

function assert(condition: boolean, name: string) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${name}`);
  }
}

function collect(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collect(full, out);
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const root = path.resolve(__dirname, "..");
const srcFiles = collect(path.join(root, "src"));
const uiFiles = srcFiles.filter((f) => f.includes(`${path.sep}components${path.sep}ui${path.sep}`));

function filesMatching(files: string[], pattern: RegExp): string[] {
  return files
    .filter((f) => pattern.test(fs.readFileSync(f, "utf8")))
    .map((f) => path.relative(root, f));
}

console.log("\n=== UI primitives: @ui-sdk/react migration ===");

const radix = filesMatching(srcFiles, /@radix-ui\//);
assert(radix.length === 0, `no @radix-ui imports remain in src/ ${radix.join(", ")}`);

const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const radixDeps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).filter((d) =>
  d.startsWith("@radix-ui/")
);
assert(radixDeps.length === 0, `package.json has no @radix-ui dependencies ${radixDeps.join(", ")}`);
assert(Boolean(pkg.dependencies["@ui-sdk/react"]) && Boolean(pkg.dependencies["@ui-sdk/core"]), "@ui-sdk/react and @ui-sdk/core are dependencies");

const asChild = filesMatching(srcFiles, /\basChild\b/);
assert(asChild.length === 0, `no asChild prop remains in src/ ${asChild.join(", ")}`);

const roleButton = filesMatching(srcFiles, /role=["']button["']/);
assert(roleButton.length === 0, `no role="button" on non-native elements in src/ ${roleButton.join(", ")}`);

const sdkEntries = ["button", "dialog", "menu", "tabs", "checkbox", "switch", "select", "input", "textarea", "label"];
for (const entry of sdkEntries) {
  const imported = uiFiles.some((f) =>
    fs.readFileSync(f, "utf8").includes(`@ui-sdk/react/${entry}"`)
  );
  assert(imported, `src/components/ui wraps @ui-sdk/react/${entry}`);
}

const css = fs.readFileSync(path.join(root, "src/app/globals.css"), "utf8");
const layerAt = css.indexOf("@layer ui-sdk;");
const tailwindAt = css.indexOf('@import "tailwindcss"');
assert(layerAt !== -1 && tailwindAt !== -1 && layerAt < tailwindAt, '@layer ui-sdk; precedes @import "tailwindcss" in globals.css');
assert(!/data-\[state=/.test(css), "globals.css has no Radix data-[state=...] selectors");

const radixState = filesMatching(srcFiles, /data-\[state=(open|closed|checked|active)\]/);
assert(radixState.length === 0, `no Radix data-[state=...] class variants remain ${radixState.join(", ")}`);

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
}
