#!/usr/bin/env node
import fs from "fs";
import path from "path";
import chalk from "chalk";
import { componentRegistry } from "./component-registry";

const PROJECT_ROOT = process.cwd();
const TEMPLATE_ROOT = path.join(__dirname, "../template/components");

/* ---------------------------------- */
/* Utilities                           */
/* ---------------------------------- */

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function getComponentsDir() {
  const srcComponents = path.join(PROJECT_ROOT, "src", "components");
  const rootComponents = path.join(PROJECT_ROOT, "components");

  if (fs.existsSync(srcComponents)) return srcComponents;

  if (fs.existsSync(path.join(PROJECT_ROOT, "src"))) {
    ensureDir(srcComponents);
    return srcComponents;
  }

  ensureDir(rootComponents);
  return rootComponents;
}

type Options = {
  /** Replace existing files that differ from the template. */
  overwrite: boolean;
};

/** Files that exist, differ from the template, and were left alone. */
const skippedDiffering: string[] = [];

/** Compare ignoring line endings, so a CRLF checkout isn't "different". */
function sameContent(a: string, b: string) {
  const read = (p: string) => fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
  return read(a) === read(b);
}

function copyFile(src: string, dest: string, { overwrite }: Options) {
  ensureDir(path.dirname(dest));
  const rel = path.relative(PROJECT_ROOT, dest);

  if (!fs.existsSync(dest)) {
    fs.copyFileSync(src, dest);
    console.log(chalk.green(`✅ Installed: ${rel}`));
    return;
  }

  if (sameContent(src, dest)) {
    console.log(chalk.gray(`✔ Up to date: ${rel}`));
    return;
  }

  if (overwrite) {
    fs.copyFileSync(src, dest);
    console.log(chalk.magenta(`♻️ Overwritten: ${rel}`));
    return;
  }

  skippedDiffering.push(rel);
  console.log(chalk.yellow(`⚠️ Skipped (exists, differs): ${rel}`));
}

/* ---------------------------------- */
/* Dependency-aware installer          */
/* ---------------------------------- */

const installed = new Set<string>();

function installComponent(name: string, options: Options) {
  const meta = componentRegistry[name];
  if (!meta || installed.has(name)) return;
  installed.add(name);

  // Install internal dependencies first
  // (with --overwrite these are refreshed too, so fields and the shared
  // types/core stay on the same version)
  meta.dependsOn?.forEach((dep) => installComponent(dep, options));

  // Copy template files
  const targetRoot = path.join(getComponentsDir(), "app-form");

  meta.files.forEach((relativeFile) => {
    const src = path.join(TEMPLATE_ROOT, relativeFile);
    const dest = path.join(targetRoot, relativeFile.replace(/^app-form\//, ""));
    copyFile(src, dest, options);
  });

  // Warnings (after install)
  if (meta.external?.length) {
    console.log(
      chalk.yellow(
        `⚠️ Requires external dependencies: ${meta.external.join(", ")}`
      )
    );
    console.log(chalk.blue(`👉 Run: npm install ${meta.external.join(" ")}`));
  }

  if (meta.requires?.length) {
    meta.requires.forEach((req) => {
      if (!requiredFileExists(req)) {
        console.log(
          chalk.yellow(
            `⚠️ Missing required file: ${req} (looked in ./ and ./src/)`
          )
        );
        if (req === "lib/utils.ts") {
          console.log(
            chalk.blue("👉 Run: npx shadcn@latest init (it creates lib/utils.ts)")
          );
        }
      }
    });
  }
}

/**
 * Registry `requires` paths are written relative to the source root
 * (e.g. "lib/utils.ts"). Projects with a `src/` directory keep them under
 * `src/`, so check both locations, like getComponentsDir() does.
 */
function requiredFileExists(req: string) {
  return [PROJECT_ROOT, path.join(PROJECT_ROOT, "src")].some((root) =>
    fs.existsSync(path.join(root, req))
  );
}

/* ---------------------------------- */
/* shadcn/ui summary                   */
/* ---------------------------------- */

function printShadcnSummary() {
  // Components installed in this run that declare shadcn/ui requirements
  const withShadcn = [...installed].filter(
    (name) => componentRegistry[name]?.shadcn?.length
  );

  if (withShadcn.length === 0) return;

  console.log(chalk.cyan("\n🎨 Required shadcn/ui components:\n"));

  const all = new Set<string>();

  withShadcn.forEach((name) => {
    const shadcn = componentRegistry[name].shadcn!;
    shadcn.forEach((c) => all.add(c));
    console.log(`  ${chalk.green(name)} → ${shadcn.join(", ")}`);
  });

  console.log(
    chalk.blue(
      `\n👉 Install any you don't already have:\n   npx shadcn@latest add ${[
        ...all,
      ].join(" ")}`
    )
  );
  console.log("");
}

/* ---------------------------------- */
/* Commands                            */
/* ---------------------------------- */

function listComponents() {
  console.log(chalk.cyan("\n📦 Available app-form components:\n"));

  Object.entries(componentRegistry).forEach(([name, meta]) => {
    console.log(
      `  - ${chalk.green(name)}${
        meta.description ? ` — ${meta.description}` : ""
      }`
    );
  });

  console.log("");
}

function printSkippedSummary(command: string) {
  if (skippedDiffering.length === 0) return;

  const n = skippedDiffering.length;
  console.log(
    chalk.yellow(
      `\n⚠️ ${n} existing file${n > 1 ? "s differ" : " differs"} from this version of app-form and ${n > 1 ? "were" : "was"} kept.`
    )
  );
  console.log(
    chalk.blue(
      `👉 To replace ${n > 1 ? "them" : "it"} (your local edits will be lost), re-run:\n   npx app-form ${command} --overwrite`
    )
  );
  console.log("");
}

function installAll(names: string[], options: Options) {
  names.forEach((name) => installComponent(name, options));
  printShadcnSummary();
}

/* ---------------------------------- */
/* CLI Router                          */
/* ---------------------------------- */

function printUsage() {
  console.log(`
${chalk.cyan("Usage:")}
  npx app-form list
  npx app-form add <component...> [--overwrite]
  npx app-form init [--overwrite]

${chalk.cyan("Options:")}
  -o, --overwrite   Replace existing files that differ from the template,
                    including the shared app-form core and types files.
                    Local edits to those files are lost.
  -h, --help        Show this help
  -v, --version     Show the app-form version
`);
}

function fail(message: string, hint?: string): never {
  console.log(chalk.red(`❌ ${message}`));
  if (hint) console.log(chalk.blue(`👉 ${hint}`));
  process.exit(1);
}

function run() {
  const args = process.argv.slice(2);
  const flags = args.filter((a) => a.startsWith("-"));
  const [command, ...names] = args.filter((a) => !a.startsWith("-"));

  const known = ["-o", "--overwrite", "-h", "--help", "-v", "--version"];
  const unknown = flags.filter((f) => !known.includes(f));
  if (unknown.length) {
    printUsage();
    fail(`Unknown option: ${unknown.join(", ")}`);
  }

  if (flags.includes("-v") || flags.includes("--version")) {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(__dirname, "../package.json"), "utf8")
    );
    console.log(pkg.version);
    return;
  }

  if (!command || flags.includes("-h") || flags.includes("--help")) {
    printUsage();
    return;
  }

  const options: Options = {
    overwrite: flags.includes("-o") || flags.includes("--overwrite"),
  };

  switch (command) {
    case "list":
      listComponents();
      break;

    case "add": {
      if (names.length === 0) {
        fail(
          "Missing component name.",
          "Usage: npx app-form add app-input-field [app-textarea ...]"
        );
      }
      // Validate everything before copying anything
      const unknownNames = names.filter((n) => !componentRegistry[n]);
      if (unknownNames.length) {
        fail(
          `Unknown component${unknownNames.length > 1 ? "s" : ""}: ${unknownNames.join(", ")}`,
          "Run: npx app-form list"
        );
      }
      if (options.overwrite) {
        console.log(chalk.magenta("\n♻️ --overwrite: existing files that differ will be replaced.\n"));
      }
      installAll(names, options);
      printSkippedSummary(`add ${names.join(" ")}`);
      break;
    }

    case "init":
      console.log(chalk.cyan("\n⚙️ Installing all app-form components...\n"));
      if (options.overwrite) {
        console.log(chalk.magenta("♻️ --overwrite: existing files that differ will be replaced.\n"));
      }
      installAll(Object.keys(componentRegistry), options);
      printSkippedSummary("init");
      break;

    default:
      printUsage();
      fail(`Unknown command: ${command}`);
  }
}

run();
