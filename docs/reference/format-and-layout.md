# Archive Format and Repository Layout

This document describes the repository layout, publication structures, manifest contracts, and general file conventions of OmenArchive.

## Format Version

OmenArchive adheres to the format declared in [`schemas/archive-format.json`](../../schemas/archive-format.json):
- **`version`**: `8`

Every reader and validator requires exactly this version. Every breaking change increments it.

## Repository Layout

```text
OmenArchive/
├── collections/                  # Multi-publication core collections
│   └── pathfinder-core.yml
├── docs/                         # Guides, references, and migrations
│   ├── how-to/                   # Step-by-step contribution guides
│   ├── reference/                # Detailed syntax and layout specifications
│   ├── mechanics.docc/           # Native DocC mechanics catalog
│   ├── converter-ownership.md    # Upstream refresh and field ownership
│   ├── glossary.md               # Definitions of domain terms
│   └── troubleshooting.md        # Common validation errors and remedies
├── mechanics/                    # Mechanics module JSON descriptors
│   ├── me.atkn.omen.pf2e.playercore.json
│   └── me.atkn.omen.pf2e.playercore-spellcasting.json
├── schemas/                      # JSON Schema definitions (Draft 2020-12)
│   ├── archive-format.json
│   ├── character-*.schema.json
│   ├── official-option-lists.yml
│   └── utility-types/
├── scripts/                      # Local validation scripts
│   ├── check-schemas.mjs
│   ├── check-links.sh
│   └── validate.sh
└── src/                          # Authored publication records
    ├── paizo-pathfinder-player-core/
    │   ├── publication.yml
    │   ├── action/
    │   ├── ancestry/
    │   ├── archetype/
    │   ├── background/
    │   ├── class/
    │   ├── companion/
    │   ├── condition/
    │   ├── domain/
    │   ├── feat/
    │   ├── item/
    │   ├── spell/
    │   └── versatile-heritage/
    └── paizo-pathfinder-player-core-2/
        └── ...
```

## Publication Manifests

Each publication folder in `src/{publication}/` must contain a `publication.yml` matching [`schemas/publication.schema.json`](../../schemas/publication.schema.json).

```yaml
id: paizo-pathfinder-player-core
publisher: Paizo
title: Pathfinder Player Core
published: "2023-11-15"
mechanicsModules:
- moduleID: me.atkn.omen.pf2e.playercore
  alias: core
  revision: 1
- moduleID: me.atkn.omen.pf2e.playercore-spellcasting
  alias: spellcasting
  revision: 1
externalRecords:
- omen://feat/animal-companion-druid?source=paizo-pathfinder-player-core
spellcastingSources:
  bard-focus-spells: 82cec964-0fa9-5155-b45a-790771953c07
```

[`schemas/publication.schema.json`](../../schemas/publication.schema.json) holds the full list of keys and what each accepts; the example shows the common ones. `id`, `publisher`, `title`, `published` and `mechanicsModules` are required.

- **`id`**: Must match the publication directory name and the canonical publisher/title slug.
- **`published`**: The release date, `YYYY-MM-DD`.
- **`mechanicsModules`**: A list of `{moduleID, alias, revision}`. The alias (`core`, `spellcasting`) is the short name that `rules:` blocks use for the module (`core/add-feat`); `moduleID` is the module's ID, and `revision` is the module revision the publication is written against; the validator refuses a revision that is newer than the module's own.
- **`spellcastingSources`**: Optional. Maps each spellcasting source a publication's rules name to its ID. The key is kebab-case after the source's name (`ranger-focus-spells`, `hag-magic`); a rule writes the key as its `source`. A publication declares a key once, its ID appears nowhere else in the publication's records, and two source names that give one key are refused. A publication that adds to another's source declares the same key with the same ID. See [Spellcasting Tables and Sources](spellcasting.md#source-keys).
- **`externalRecords`**: Declares fully qualified references (`omen://...`) to records from publications not yet imported into the archive that are referenced by this publication.
- **`requires`**: Optional, from format 6. A list of the publication ids this publication needs. A reference, prerequisite or grant that names a record of another publication with `?source=` fails without that publication, so the validator expects the publication's id here and, when it is missing, names the publication and the first use. Two uses are exempt: a record listed in `externalRecords`, and a link in a description, which only loses its target without the publication. A publication does not list itself or list another twice.
- **`vocabularies`**: Optional, from format 6. A map from a vocabulary's name to its `terms` (kebab-case words). With `extends: <module alias>/<vocabulary>` the entry adds terms to a vocabulary a mechanics module declares; without it, the entry declares a vocabulary of the book's own. A vocabulary is closed to other books when it is ordered, or when the rules engine acts on every one of its words (`movement`, `modifier-type`, `pool-refresh`, `trait-kind`, `lasts-until`, `roll-target`), unless its module marks it open. For example, `vocabularies: {weapon-group: {extends: core/weapon-group, terms: [harpoon]}}` adds one term to the weapon groups.
- **`facts`**: Optional, from format 6. The facts the publication's records state under `facts:`, each declared once for a collection with its type (`- {collection: '@domain', name: domain-spell, type: '@spell'}`). See [Facts](filters.md#facts-from-format-6).
- **`license`**: Optional, from format 7. The licence of the publication's rules text. The only accepted value is `ORC`.
- **`kind`**: Optional, from format 8. What sort of book the publication is, so that a list of books can group them: `rulebook`, `setting` (a book about the setting's places and people), `adventure` (an adventure path volume, a compilation, a standalone adventure or an organized play scenario) or `players-guide` (the player's guide to an adventure path). Leave the key out when none fits.
- **`incompleteFamilies`**: Optional, from format 8. The kinds of record that the archive doesn't have all of yet for this publication: `incompleteFamilies: [class, feat]`. The words are `action`, `ancestry`, `archetype`, `background`, `class`, `companion`, `condition`, `domain`, `feat`, `feature`, `heritage`, `item`, `rule` and `spell`. Leave the key out when the publication is complete.
- **`optionLists`**: Optional, from format 7. The option lists of the publication's classes. See [Option Lists of a Class](#option-lists-of-a-class).

## Resource Families: Flat vs. Bundle Layouts

The archive classifies records into 13 distinct families:

| Family | Layout | Path Pattern | Schema |
| :--- | :--- | :--- | :--- |
| `action` | Flat | `src/{pub}/action/{slug}.yml` | `character-action.schema.json` |
| `spell` | Flat | `src/{pub}/spell/{slug}.yml` | `character-spell.schema.json` |
| `item` | Flat | `src/{pub}/item/{slug}.yml` | `character-item.schema.json` |
| `background` | Flat | `src/{pub}/background/{slug}.yml` | `character-background.schema.json` |
| `feat` | Flat | `src/{pub}/feat/{slug}.yml` | `character-feat.schema.json` |
| `domain` | Flat | `src/{pub}/domain/{slug}.yml` | `character-domain.schema.json` |
| `companion` | Flat | `src/{pub}/companion/{slug}.yml` | `character-companion.schema.json` |
| `condition` | Flat | `src/{pub}/condition/{slug}.yml` | `character-condition.schema.json` |
| `versatile-heritage` | Flat | `src/{pub}/versatile-heritage/{slug}.yml` | `character-heritage.schema.json` |
| `ancestry` | Bundle | `src/{pub}/ancestry/{name}/{name}.yml`<br>`src/{pub}/ancestry/{name}/features/{slug}.yml`<br>`src/{pub}/ancestry/{name}/heritages/{slug}.yml` | `character-ancestry.schema.json`<br>`character-feature.schema.json`<br>`character-heritage.schema.json` |
| `class` | Bundle | `src/{pub}/class/{name}/{name}.yml`<br>`src/{pub}/class/{name}/features/{slug}.yml`<br>`src/{pub}/class/{name}/{list}/{slug}.yml` | `character-class.schema.json`<br>`character-feature.schema.json`<br>`character-feature.schema.json` |
| `archetype` | Bundle | `src/{pub}/archetype/{name}/{name}.yml`<br>`src/{pub}/archetype/{name}/feats/{slug}.yml` | `character-archetype.schema.json`<br>`character-feat.schema.json` |

### Heritages for Another Publication's Ancestry

From format 8, a publication can hold `ancestry/{ancestry}/heritages/{slug}.yml` for an ancestry that it doesn't hold. Exactly one publication in its `requires` holds the ancestry. The heritage keeps its own publication's `?source=`. An ancestry's `features/` folder is never split this way.

### Option Lists of a Class

A class can have lists of options a player picks from: a bard's `muses/`, a witch's `patrons/`. The publication that holds the class declares each list once, under `optionLists` in its `publication.yml`:

<!-- docs-check: not a whole example — one key of a publication.yml shown on its own -->
```yaml
optionLists:
- {collection: '@class.witch.patrons', noun: {one: patron, other: patrons}}
- {collection: '@class.cleric.doctrine-features'}
```

- **`collection`** is `@class.{class}.{list}`, and `{list}` is the name of the folder `class/{class}/{list}/`. Its files use the `character-feature` schema. `features` is not an option list: that folder holds what the class grants.
- **`noun`** is optional: what one option and several are called in a sentence. Give both forms or neither. Two classes can have a list of the same name, each with its own noun.
- **The class is the publication's own.** A list on a class that the publication doesn't hold is refused, and so is a second declaration of the same list.
- **Another publication can add options to the list.** It puts the file in its own `class/{class}/{list}/` folder and names the publication that declares the list under `requires`. It doesn't declare the list. Any other file for a class that the publication doesn't hold is refused.
- **A folder that no publication declares is refused.**
- **A declared list can be empty**, for other publications to fill. Only a question with `optional: true` can ask about an empty list; it isn't asked until a record joins the list.

[`schemas/official-option-lists.yml`](../../schemas/official-option-lists.yml) repeats the lists of the publications in this repository. A checker can then check an archive that adds to one of those lists and doesn't hold its publication. A script writes the file; edit the `publication.yml` instead.

## Collections

Collections live under `collections/*.yml` and conform to [`schemas/collection.schema.json`](../../schemas/collection.schema.json). They group publications into curated bundles (such as `pathfinder-core`):

<!-- docs-check: not a whole example — fields of a collection file shown on their own -->
```yaml
id: pathfinder-core
name: Pathfinder Core
publications:
  - paizo-pathfinder-player-core
  - paizo-pathfinder-player-core-2
```

## Equipment Taxonomy

An item's `type` is one of eight values, declared in the item schema:
- `equipment` (adventuring gear, alchemical items, tools)
- `weapon`
- `armor`
- `shield`
- `consumable`
- `container`
- `treasure`
- `kit`

Each type has structured attributes defined in [`schemas/character-item.schema.json`](../../schemas/character-item.schema.json).

## General Authoring Conventions

- **Encoding**: All YAML files must be encoded in UTF-8 without byte order marks (BOM).
- **Naming**: Filename slugs use lowercase kebab-case (`reactive-strike.yml`).
- **One Record per File**: Exactly one resource per YAML document. Multi-document YAML streams (`---`) are disallowed.
- **No Raw Importer Bloat**: Never commit raw Foundry JSON, system flags, or temporary staging artifacts into the archive.
- **Stable Slugs**: Slugs are derived from the canonical English name of the game element. Do not prefix filenames with levels (write `reactive-strike.yml`, not `01-reactive-strike.yml`).
