// Runs check-schemas.mjs over a small archive of two outside publications: one has a class with an option list, and the
// other adds an option to that list and one to an official list. Each planted fault must be refused, by name.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const repository = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const official = "paizo-pathfinder-player-core";
const spirits = "src/lantern-press-supplement/class/shaman/spirits/ember.yml";
const patrons = "src/lantern-press-supplement/class/witch/patrons/lantern-keeper.yml";
const supplement = "src/lantern-press-supplement/publication.yml";

const publication = (id, extra = "") => `id: ${id}
publisher: Lantern Press
title: ${id}
published: "2026-01-01"
mechanicsModules:
- {moduleID: me.atkn.omen.pf2e.playercore, alias: core, revision: 1}
${extra}`;
const requires = (...ids) => `requires: [${ids.join(", ")}]\n`;
const feature = (name) => `name: ${name}\nlevel: 1\ndescription: Plain.\n`;

function check(changes = {}, args = []) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "check-schemas-"));
  try {
    fs.mkdirSync(path.join(root, "scripts"));
    fs.copyFileSync(path.join(repository, "scripts/check-schemas.mjs"), path.join(root, "scripts/check-schemas.mjs"));
    fs.cpSync(path.join(repository, "schemas"), path.join(root, "schemas"), { recursive: true });
    fs.symlinkSync(path.join(repository, "node_modules"), path.join(root, "node_modules"));
    const files = {
      "src/lantern-press-tidewatch/publication.yml": publication(
        "lantern-press-tidewatch", "license: ORC\noptionLists:\n- {collection: '@class.shaman.spirits'}\n"),
      "src/lantern-press-tidewatch/class/shaman/spirits/tide.yml": feature("tide"),
      [supplement]: publication("lantern-press-supplement", requires("lantern-press-tidewatch", official)),
      [spirits]: feature("ember"),
      [patrons]: feature("lantern keeper"),
      ...changes,
    };
    for (const [file, text] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(path.join(root, file), text);
    }
    const run = spawnSync(process.execPath, [path.join(root, "scripts/check-schemas.mjs"), ...args], { cwd: root, encoding: "utf8" });
    return { status: run.status, output: run.stdout + run.stderr };
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

function refuses(changes, message, args) {
  const { status, output } = check(changes, args);
  assert.equal(status, 1, output);
  assert.ok(output.includes(message), output);
  assert.ok(output.includes("1 error(s)"), output);
}

test("an option in another publication's list passes when its own requires that publication", () => {
  const { status, output } = check();
  assert.equal(status, 0, output);
});

test("an option in the list of a publication its own doesn't require is refused", () => {
  const missing = { [supplement]: publication("lantern-press-supplement", requires(official)) };
  const message = `${spirits}: @class.shaman.spirits is a list of lantern-press-tidewatch: `
    + "add lantern-press-tidewatch to requires in this book's publication.yml";
  refuses(missing, message);
  refuses(missing, message, [spirits]);
});

test("the same for the list of an official publication the archive doesn't hold", () => {
  refuses({ [supplement]: publication("lantern-press-supplement", requires("lantern-press-tidewatch")) },
    `${patrons}: @class.witch.patrons is a list of ${official}: add ${official} to requires in this book's publication.yml`);
});

test("a folder no publication declares is refused", () => {
  refuses({ "src/lantern-press-tidewatch/class/shaman/totems/owl.yml": feature("owl") }, "totems/owl.yml: unmapped archive path");
});

test("a licence the archive doesn't take is refused, and so is a blank one", () => {
  const licensed = (license) => ({ [supplement]: publication("lantern-press-supplement",
    `license: ${license}\n` + requires("lantern-press-tidewatch", official)) });
  refuses(licensed("OGL"), `${supplement}: $.license: OGL is not a licence the archive takes; it takes ORC`);
  refuses(licensed("'  '"), `${supplement}: schema error at $/license`);
});
