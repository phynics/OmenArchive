# Using OmenArchive

OmenArchive is the human-edited source repository for Pathfinder 2e Remaster game data. It defines the schemas, stores curated game resources, and serves as the authoritative source of truth from which runtime stores (like OmenDB) and third-party databases are built.

---

## Reference Manual Hub

Detailed technical specifications are divided into focused topic guides:

| Guide | Description |
| :--- | :--- |
| [**Format and Repository Layout**](docs/reference/format-and-layout.md) | File trees, publication manifests (`publication.yml`), collections, and the version rule. |
| [**Identities and References**](docs/reference/identities-and-references.md) | `@reference` syntax, canonical `omen://` URIs, member resolution, and prose links. |
| [**Rules and Inputs**](docs/reference/rules-and-inputs.md) | The `rules` array, choices (`$.` paths), effect invocations, and input typing. |
| [**Character Lists**](docs/reference/character-lists.md) | Declared, typed, derived sets of items (`declare-list`, `add-to-list`, `addTo:`, `distinct`, `$.list[].field`). |
| [**Sheet Expressions**](docs/reference/expressions.md) | The expression language of sheet values: grammar, operators, `$` reads, conditions and rounding. |
| [**Filters**](docs/reference/filters.md) | Filtering syntax for dynamic choices (`all`, `any`, traits, levels, and prerequisites). |
| [**Spellcasting Tables**](docs/reference/spellcasting.md) | Compact class spell tables (`spellcasting:` block), slot progression, and repertoires. |
| [**Family Conventions**](docs/reference/family-conventions.md) | Structural schemas, directory locations, and examples for all 14 content families. |
| [**Consuming the Archive**](docs/consuming-the-archive.md) | Guide for third parties reading the archive's YAML without Swift. |
| [**Converter Ownership**](docs/converter-ownership.md) | Field ownership during upstream refreshes (`"x-omen-ownership": "archive"`). |
| [**Moving From Format 7 to Format 8**](docs/migrations/format-8.md) | What format 8 adds. |
| [**Moving From Format 6 to Format 7**](docs/migrations/format-7.md) | What a reader of format 6 must change. |
| [**Moving From Format 5 to Format 6**](docs/migrations/format-6.md) | What a reader of format 5 must change, and what moved. |

---

## Writing Values

The mechanics descriptor gives every rule input a type, and a file is written in the plainest value of
that type ([the full rules](docs/reference/rules-and-inputs.md)):

- Sheet expressions and `$` paths are bare: `maximum: (max 1 (divide $.level 2))`. The backslash escape
  (`\$.path`) is only for inputs that take text.
  [Sheet expressions](docs/reference/expressions.md) has the operators, the reads and the rounding.
- Authored files carry no comments: the canonical writer (`omen-archive canonicalize`) drops them.
  Put a note in the record's `description`, or in the pull request.
- A prerequisite on a record is `has: '@feat.power-attack'`, never its name. A feat's `prerequisites:` entry also
  carries the printed words in `text:`:

  <!-- docs-check: not a whole example — one field of a feat -->
  ```yaml
  prerequisites:
  - text: Domain Initiate
    has: '@feat.domain-initiate'
  ```

  A `prerequisites:` entry on a rule takes the bare condition (`- has: '@feat.domain-initiate'`), with no `text:`.
- An attribute is spelled out (`wisdom`), never abbreviated; the decoded wire form keeps `wis`.
- An item's numbers are in the `details` block of its type: `runes`, `bonus`, `splash` and `persistent` damage. A property rune is a reference (`'@item.flaming'`), and an apex item's `apex` stands at the top of the record.
- A proficiency rank is a word under the input name `rank` (`rank: expert`); a number is not a rank. In a sheet expression a rank is a word too: `(gte $.skills.diplomacy.rank master)`.
- A kind is a word (`skill: arcana`, `rankPolicy: cantrip`), or a one-key map when it carries a datum
  (`rankPolicy: { fixed: 4 }`, `castFrequency: { perDay: 1 }`, `skill: { lore: Name }`).
- A grant setting in `with:` is the value it grants. A bare value is read as a **skill**; any other type is
  spelled `{ type: core/terrain, value: underground }`. `{ from: [...] }` and `{ choice: $.path }` are the other two.
- A choice lists its cases as words (`cases: [air, earth]`), names its answer `type:` on the choice, and writes
  `freeText: true` and `records: { filter: …, from: $.path }`.
- A rule that is a companion's says so with `companion:`, a condition judged once has `asked: on-gain`, and a question answered each day has `until: daily-preparations` ([rules](docs/reference/rules-and-inputs.md)).
- A record that is unconfirmed, deprecated or disabled says so in `status:` ([status](docs/reference/family-conventions.md#status)).
- A list is named by its plain `$` path (`list: $.feats.assurance.skills`), with no backslash, and an item added to it is `{choice: $.path}` or a value with its type (`{type: core/skill, literal: athletics}`). [Character lists](docs/reference/character-lists.md) have the rest.
- An input equal to its default, an empty string, an empty list and a null are left out, and the reader puts them back.
  The check rejects an empty array.

---

## 14 Content Families Index

- **Actions**: `src/{pub}/action/{slug}.yml` — [Action Conventions](docs/reference/family-conventions.md#1-actions)
- **Spells**: `src/{pub}/spell/{slug}.yml` — [Spell Conventions](docs/reference/family-conventions.md#2-spells)
- **Ancestries**: `src/{pub}/ancestry/{ancestry}/{ancestry}.yml` — [Ancestry Conventions](docs/reference/family-conventions.md#3-ancestries)
- **Conditions**: `src/{pub}/condition/{slug}.yml` — [Condition Conventions](docs/reference/family-conventions.md#4-conditions)
- **Rules**: `src/{pub}/rule/{slug}.yml` — [Rule Conventions](docs/reference/family-conventions.md#rules)
- **Backgrounds**: `src/{pub}/background/{slug}.yml` — [Background Conventions](docs/reference/family-conventions.md#5-backgrounds)
- **Classes**: `src/{pub}/class/{class}/{class}.yml` — [Class Conventions](docs/reference/family-conventions.md#6-classes)
- **Feats**: `src/{pub}/feat/{slug}.yml` — [Feat Conventions](docs/reference/family-conventions.md#7-feats)
- **Heritages**: `src/{pub}/ancestry/{ancestry}/heritages/{slug}.yml` and `src/{pub}/versatile-heritage/{slug}.yml` — [Heritages in Family Conventions](docs/reference/family-conventions.md#8-heritages-and-versatile-heritages)
- **Archetypes**: `src/{pub}/archetype/{archetype}/{archetype}.yml` — [Archetype Conventions](docs/reference/family-conventions.md#9-archetypes)
- **Items**: `src/{pub}/item/{slug}.yml` — [Item Conventions](docs/reference/family-conventions.md#10-items-and-equipment)
- **Domains**: `src/{pub}/domain/{slug}.yml` — [Domain Conventions](docs/reference/family-conventions.md#11-domains)
- **Companions**: `src/{pub}/companion/{slug}.yml` — [Companion Conventions](docs/reference/family-conventions.md#12-companions)
- **Features**: `src/{pub}/class/{class}/features/{slug}.yml` — [Feature Conventions](docs/reference/family-conventions.md#13-features)

---

## Validation Checklist Before Rebuild

Run validation checks locally:

```bash
# Fast schema check without Swift
npm run check-schemas

# Check documentation links
bash scripts/check-links.sh
```

Before committing:
1. All authored YAML files are UTF-8 encoded and read with the YAML 1.2 core schema; quote any scalar that would read as a boolean, a date, or a number other than decimal. One authored file is at most 1,048,576 bytes and 100,000 nodes, and uses no YAML anchors or aliases; a reader refuses a file over a limit, naming the file and the limit.
2. File paths strictly match `{publication}/{family}/{slug}.yml` or the bundle conventions.
3. Every file validates against its JSON Schema under `schemas/`. A key the schema does not list is an error in every object. A count, a page number and a hit-point value have the range its schema gives, and text (a name, description, trait or reason, for example) is not empty or only spaces.
4. `@` references and `omen://` URI destinations resolve to valid targets. From format 6, a path without `?source=` means the file's own publication (a record of another publication needs its `?source=`), and a description's link to the file's own publication is written without it.
5. No unreviewed Foundry rule element JSON exists in descriptive text fields.
