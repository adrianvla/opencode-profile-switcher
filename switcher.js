#!/usr/bin/env node

import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SWITCHER_JSON = path.join(__dirname, "switcher.json");

function readConfig() {
  return JSON.parse(fs.readFileSync(SWITCHER_JSON, "utf8"));
}

function writeConfig(config) {
  fs.writeFileSync(SWITCHER_JSON, JSON.stringify(config, null, 2) + "\n");
}

function profileName(profilePath) {
  const base = path.basename(profilePath);
  return base.startsWith("opencode_") ? base.slice("opencode_".length) : base;
}

function copyDir(src, dest) {
  const srcArg = src.endsWith("/") ? src : src + "/";
  const destArg = dest.endsWith("/") ? dest : dest + "/";
  fs.mkdirSync(dest, { recursive: true });
  execSync(`rsync -a --delete "${srcArg}" "${destArg}"`, { stdio: "inherit" });
}

function listProfiles(config) {
  console.log(`opencode dir : ${config.opencodeDir}`);
  console.log(`current      : ${config.current ? profileName(config.current) : "(none)"}`);
  console.log("");
  console.log("Available profiles:");
  for (const p of config.profiles) {
    const name = profileName(p);
    const active = p === config.current ? " *" : "";
    console.log(`  ${name}${active}  (${p})`);
  }
}

function resolveProfile(config, arg) {
  // Match by full path or by derived name (case-insensitive)
  return (
    config.profiles.find((p) => p === arg) ||
    config.profiles.find((p) => profileName(p).toLowerCase() === arg.toLowerCase())
  );
}

function switchProfile(targetPath, noCurrent) {
  const config = readConfig();
  const hasCurrent = config.current !== null && config.current !== undefined;

  if (hasCurrent && !noCurrent) {
    console.log(`Saving current config to: ${config.current}`);
    copyDir(config.opencodeDir, config.current);
  } else if (hasCurrent && noCurrent) {
    console.log("Skipping backup of current config (--no-current).");
  }

  console.log(`Loading profile into: ${config.opencodeDir}`);
  copyDir(targetPath, config.opencodeDir);

  config.current = targetPath;
  writeConfig(config);

  console.log(`Switched to profile: ${profileName(targetPath)}`);
}

// --- CLI entry point ---

const args = process.argv.slice(2);
const noCurrent = args.includes("--no-current");
const positional = args.filter((a) => !a.startsWith("--"));
const command = positional[0];

if (!command || command === "list") {
  listProfiles(readConfig());
  process.exit(0);
}

if (command === "use") {
  const profileArg = positional[1];
  if (!profileArg) {
    console.error("Usage: node switcher.js use <profile> [--no-current]");
    process.exit(1);
  }
  const config = readConfig();
  const target = resolveProfile(config, profileArg);
  if (!target) {
    console.error(`Profile not found: "${profileArg}"`);
    console.error(`Available: ${config.profiles.map(profileName).join(", ")}`);
    process.exit(1);
  }
  switchProfile(target, noCurrent);
  process.exit(0);
}

// Treat unknown positional as a profile name shorthand
const config = readConfig();
const target = resolveProfile(config, command);
if (target) {
  switchProfile(target, noCurrent);
  process.exit(0);
}

console.error(`Unknown command or profile: "${command}"`);
console.error("");
console.error("Usage:");
console.error("  node switcher.js                        # list profiles");
console.error("  node switcher.js list                   # list profiles");
console.error("  node switcher.js use <profile>          # switch profile");
console.error("  node switcher.js <profile>              # switch profile (shorthand)");
console.error("  node switcher.js use <profile> --no-current  # switch without saving current");
process.exit(1);
