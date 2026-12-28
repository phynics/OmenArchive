# Converter Ownership and Upstream Refresh

This document explains the relationship between the upstream Foundry PF2e data converter, the automated refresh pipeline, and the human-curated content in OmenArchive.

## Overview

OmenArchive is the authoritative human-edited repository for Pathfinder 2e Remaster game content. While a significant portion of descriptive text originates from upstream data extracts (e.g. from `foundryvtt/pf2e`), mechanical logic, builder interactions, and Remaster alignments are curated directly in this repository.

When an automated refresh occurs, the converter reconciles incoming upstream updates against existing archive files. Understanding field ownership ensures that your manual contributions are preserved across automated refreshes.

## Field Ownership (`x-omen-ownership`)

Every property in our JSON schemas under `schemas/` declares an ownership model using the `x-omen-ownership` keyword:

| Ownership Value | Meaning | Examples |
| :--- | :--- | :--- |
| `"generated"` (or no annotation) | Written by the converter. A refresh updates the field when upstream changes, unless someone edited it here. | `description`, `traits`, `prerequisites`, `action`, `heightening` |
| `"archive"` | Owned by OmenArchive. **Never** overwritten by automated refreshes. | `rules`, `spellcasting`, `mechanicsScope`, `unsupportedReason` |

`name`, `foundryID` and `publication` tie a record to its upstream source, so a refresh always writes them.

### Edits to Generated Fields

You can correct a description, a trait list or any other generated field directly in the YAML file. Each corpus manifest holds, under `generatedFields`, a short hash of the converter's last value of each field of each file it writes. A refresh compares three values: that hash, the value the converter writes now, and the value in the archive.

- The archive still holds the converter's last value: the field takes the new upstream value.
- The archive holds something else: the edit stays.
- The archive holds something else and upstream changed too: the edit stays, and the refresh lists the field so that an author can compare the two.

A field is a top-level key of the file, so an edit inside `action` keeps all of `action`. Don't edit the hashes: only a refresh writes them.

### Rules and Mechanics Preservation

- **Reviewed Rules**: When a human author adds or customizes a `rules:` block, the converter tracks this as human-reviewed. Subsequent refreshes will **never** silently overwrite reviewed rules.
- **Changed Upstream Rules**: Each entry of a corpus manifest holds a hash of the record's upstream rules (`rulesHash`, absent when it has none). When an upstream release changes them, the refresh keeps the archive's `rules` and lists the record, so that an author can compare the two.
- **Mechanics Scope**: The fields `mechanicsScope`, `unsupportedReason` and, from format 6, `unsupportedCategory` belong entirely to the archive to document implementation limits. `mechanicsScope` says where a record's rules matter:
  - `builder`: they change the character sheet, and the record's `rules` apply them.
  - `encounter`: they matter only at the table: a situation, a target, an action in play, or an option the player turns on. Nothing on the sheet waits for them, so the record needs no `unsupportedReason`. A rule that always applies, or that depends only on fixed facts of the character (a proficiency, a feat, a weapon's traits), changes the sheet and is not `encounter`.
  - `mixed`: some rules change the sheet and some matter at the table. When the sheet part is not applied yet, `unsupportedReason` says what is missing.
- **Unsupported Category** (from format 6): a record with an `unsupportedReason` also has an `unsupportedCategory`, which says what the missing part costs a player. The reason stays for the author, in words; the category is what tools count and applications read. A `builder` record has neither. The values are:
  - `numbers`: a number on the sheet is wrong or missing (a bonus, a Speed, a proficiency rank, a skill, a rider on a strike).
  - `choice`: a choice the book allows cannot be made.
  - `benefit`: a benefit the book grants is not applied.
  - `text`: the rule is in the record's description, and the player applies it.
  - `scope`: the rule is a table or encounter concern that a builder does not need.

## Hand-Authored Records

Certain records exist solely in OmenArchive and have no direct Foundry counterpart:
- Composite features generated for clean builder progression (e.g., class skill advancement tables).
- Errata corrections and Remaster bridging records.
- Records created by community contributors before upstream packs include them.

The refresh pipeline respects these records: if a file has no corresponding upstream source ID, it is preserved intact and counted as an archive-owned record.

## Reporting Upstream Data Errors vs. Archive Fixes

Before submitting a pull request, determine whether the change belongs in OmenArchive or in the upstream converter:

1. **Typo or Text Error in an Existing Description**:
   - If the error is present in the published Paizo book, it is often intentional or errata.
   - If the error is an artifact of upstream extraction, filing an issue or PR here is welcome. A refresh keeps the corrected text.
2. **Missing Rule or Interactive Choice**:
   - Always authored directly in OmenArchive! Add or update the `rules:` block in the relevant YAML file.
3. **Structured System Fields (e.g., Hit Points, Speeds, Actions)**:
   - Check if the upstream source matches the printed Remaster book. If upstream is outdated, update the file and report the issue.

**Proposing a correction:** cite the source, either Paizo's errata document or the book's printing and page number. Quote only text published under the ORC License.

## Corpus Manifests and Migrations

The `docs/` directory contains critical metadata artifacts that track upstream provenance and historic path migrations:
- **`docs/player-core-corpus-manifest.json`**: An accounting manifest tracking every record in *Pathfinder Player Core* against the pinned upstream revision.
- **`docs/player-core-2-corpus-manifest.json`**: An accounting manifest for *Pathfinder Player Core 2*.
- **`docs/gm-core-corpus-manifest.json`**: An accounting manifest for the equipment, actions and one spell of *Pathfinder GM Core*. The book's two `rule` records are hand-authored and are not in it.
- **`docs/<book>-corpus-manifest.json`**: The same for every other book. It lists only the kinds of record that the archive has of the book.
- **`docs/migrations/`**: Historical path maps (e.g. `docs/migrations/player-core-0055-v1.0.0.json`) used by consumers to preserve stable identity when records are moved or restructured between archive versions. These historical migration maps are frozen and must not be altered.

### Records That Wait

A corpus manifest can have a `setAside` list: the upstream records of the book that the archive doesn't have yet. Each entry holds the record's `foundryID`, `name`, `resourceType` and `sourcePath`, and a `reason` in one sentence. Every refresh tries these records again, and an entry leaves the list when its record arrives. The list is absent when no record waits.

A record that the archive already holds is never on the list, and neither is one whose file a person wrote.

A `missingFeatures` list names what the book's classes and ancestries have upstream and the archive lacks, because upstream has no ORC record of it. Each entry holds the `owner` (`class/fighter`), the feature's `name` and a `reason`. An entry leaves the list when someone writes the feature from the book.
