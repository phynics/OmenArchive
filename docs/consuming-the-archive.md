# Consuming the Archive

OmenArchive is designed to serve both as an authoring repository and as an open, structured database for third-party tools, character builders, virtual tabletops (VTTs), and reference websites.

This guide explains the archive's versioning promise, data architecture, identity model, and how to read the data in other environments (such as Python and Node.js) without needing Swift.

---

## 1. How to Get the Data

The archive is this repository. Clone it, or download a snapshot of it from GitHub, and read:

| Path | What It Holds |
| :--- | :--- |
| `src/` | The records: one YAML file per record, in a folder per publication. |
| `collections/` | Groups of publications that are used together. |
| `schemas/` | A JSON Schema for each family, and the format version. |
| `mechanics/` | The effects a rule can name, with their inputs. |

There is no packaged database or export to download. Pin the commit you read, so that an update of the archive is a step you choose.

---

## 2. Versioning Promise

The format and structural contract of the archive are governed by `schemas/archive-format.json`.

```json
{
  "version": 8
}
```

* **`version`:** The format's one version number. It increments when a breaking schema change or layout modification is introduced. A reader accepts exactly the version it was written for.
* **Backward-compatible additions:** Adding a field to a schema, even an optional one, increments the version, because every object in a record is closed and a reader of an older version refuses a key it does not know. Introducing new mechanics effects or adding new content families do not increment the version.
* **Contract stability:** Any change to schema structures, required fields, or identifier semantics is documented in migration notes and gated across the test suite before release. The move from version 6 to version 7 is in [Moving From Format 6 to Format 7](migrations/format-7.md), and the one before it in [Moving From Format 5 to Format 6](migrations/format-6.md).

---

## 3. Publications and Families

The archive is organized into two primary hierarchical concepts: **publications** and **families**.

### Publications (`src/<publication-id>/`)

Each top-level directory under `src/` represents a published book or source. Every publication has a `publication.yml` manifest declaring:
* `id`: Unique publication slug (`paizo-pathfinder-player-core`, `paizo-pathfinder-player-core-2` or `paizo-pathfinder-gm-core`).
* `title`: Human-readable book title.
* `publisher`: Publishing entity (e.g. `Paizo`).
* `published`: Release date (ISO 8601 calendar date).
* `mechanicsModules`: Modules and aliases used for rules in this publication.

### Families (`src/<publication-id>/<family>/`)

Families represent discrete categories of game concepts. The 14 core families are:

* `action`
* `ancestry`
* `archetype`
* `background`
* `class`
* `companion`
* `condition`
* `domain`
* `feat`
* `feature`
* `heritage`
* `item`
* `rule`
* `spell`

Some families use nested directories (option lists or bundles). For example, class features and options live in subdirectories under the owning class (`src/<pub>/class/<class>/...`).

---

## 4. Identities and Reference Resolution

Every record in the archive has a canonical URI formatted according to the [OmenPath](reference/identities-and-references.md) specification:

```text
omen://<family>/<resource-path>?source=<publication-id>
```

### Examples

* **Feat:** `omen://feat/fleet?source=paizo-pathfinder-player-core`
* **Spell:** `omen://spell/fireball?source=paizo-pathfinder-player-core`
* **Nested Feature:** `omen://archetype/bard/feats/bard-dedication?source=paizo-pathfinder-player-core`
* **Publication:** `omen://publication/paizo-pathfinder-player-core`

### Resolving References

When records cross-reference other records:
* **Fully-qualified URIs:** Unambiguously identify the target and its source publication (e.g. `omen://condition/frightened?source=paizo-pathfinder-player-core`).
* **Relative slugs:** Inside an authored file, a bare slug (e.g. `fleet`) refers to the same family within the current publication. Your reader resolves it.
* **Links in descriptions:** From format 6, an authored file leaves the file's own `?source=` out of a description's links, and an unqualified record path means the file's own publication: read `[Trip](omen://action/trip)` in a Player Core file as `omen://action/trip?source=paizo-pathfinder-player-core`. A link to a collection (no single record) stays unqualified.

For full identity details, see [Identities and References](reference/identities-and-references.md).

---

## 5. Descriptive vs. Engine-Owned Fields

Records contain two categories of information:

### Descriptive Fields (Presentation & Game Rules)

These fields represent standard tabletop RPG text and parameters intended for display, search, and manual reference:
* `name`, `description`, `traits`, `source`
  * `description` is inline Markdown: links to records (see section 4), and `**bold**` for a name that opens a paragraph or a list item (`**Heightened \(+1\)** The damage increases by 1d4.`). The books' action symbols are the words `[one-action]`, `[two-actions]`, `[three-actions]`, `[free-action]` and `[reaction]`; draw the symbol, or say its words. A table is written as lines: one line that names every cell for a table with one row (`Hardness 5, HP 20, BT 10`), else a line for each row that opens with its first cell (`Low-grade: Hardness 5, HP 20, BT 10`).
* `level` (feats, items, ancestries), `rank` (spells)
* `requirements`, `trigger`, `cost`, `prerequisites`
* Outcome descriptions (`success`, `criticalSuccess`, `failure`, `criticalFailure`)

### Engine-Owned Fields (`rules`)

The `rules` array contains structured, machine-executable declarations for rules engines and character builders (such as bonuses, granted feats, choices, and state toggles).

```yaml
rules:
  - key: speed-bonus
    effect: core/add-speed@2
    inputs:
      movement: land
      bonus: 5
```

### What the Archive Does Not Cover

* **Evaluation Engine:** The archive provides data definitions and authoring-level mechanics contracts. It deliberately does not publish a proprietary rules engine.
* **Runtime Dispatch:** Calculation order, bonus stacking rules (e.g. largest status bonus applies), and trigger condition dispatch must be evaluated according to the Pathfinder 2e Remaster rules by your own engine or application.

For detailed documentation on all available mechanics effects and their inputs, see the [DocC Mechanics Catalog](https://phynics.github.io/OmenArchive/documentation/index) (or browse source in [mechanics.docc](mechanics.docc)) or [Rules and Inputs](reference/rules-and-inputs.md).

---

## 6. Reading the Files

An authored file is compact. These are the forms a reader has to expand:

| Form | What to Do | Reference |
| :--- | :--- | :--- |
| A rule's level or input that holds its default | It is left out. Supply the default. | [Rules and Inputs](reference/rules-and-inputs.md) |
| `@` references | Turn `@feat.fleet` into the record's `omen://` URI. | [Identities and References](reference/identities-and-references.md) |
| A `spellcasting:` block | Read it as the class's table of slots and spell picks. | [Spellcasting Tables](reference/spellcasting.md) |
| `rules` | Read each effect and input by the types in `mechanics/`. | [Rules and Inputs](reference/rules-and-inputs.md) |

A tool that shows names, descriptions and traits needs only the links in the descriptions.

### Python Example

```python
from pathlib import Path

import yaml  # pip install pyyaml

publication = Path("OmenArchive/src/paizo-pathfinder-player-core")

# List the 1st-level feats that have a file of their own
for path in sorted(publication.glob("feat/**/*.yml")):
    feat = yaml.safe_load(path.read_text(encoding="utf-8"))
    if feat.get("level") == 1:
        print(f"{feat['name'].title()} [{', '.join(feat.get('traits', []))}]")
```

### Node.js Example

```javascript
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import YAML from 'yaml'; // npm install yaml

const folder = 'OmenArchive/src/paizo-pathfinder-player-core/spell';

for (const file of readdirSync(folder, { recursive: true })) {
  if (!file.endsWith('.yml')) continue;
  const spell = YAML.parse(readFileSync(join(folder, file), 'utf8'));
  if (spell.rank === 9) console.log(spell.name);
}
```

---

## 7. Licensing and Attribution Obligations

When redistributing or using data from OmenArchive in third-party software:

1. **Schemas and Tooling:** The schemas, scripts, and format definitions are licensed under the **MIT License**.
2. **Game Content:** All Pathfinder Second Edition Remaster rules text, descriptions, names, and statistics are published under the **Open RPG Creative (ORC) License**.
3. **Attribution:** If your product or tool uses this content, you must include the ORC Notice and the attribution citations specified in [NOTICE](../NOTICE) and [LICENSE.md](../LICENSE.md).
