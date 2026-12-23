# Troubleshooting Common Validation Errors

This guide documents the most common schema, reference, and mechanics validation errors in OmenArchive, explains why they occur, and shows how to resolve them.

---

## 1. Schema Validation Errors

Run the standalone schema check:
```bash
npm run check-schemas
# or
node scripts/check-schemas.mjs [path/to/file.yml]
```

### `schema error at $.<field>: is required`
- **Cause**: A mandatory property required by the schema is missing.
- **Example**: In a spell, omitting `rank` or `category`.
- **Fix**: Inspect the relevant schema under `schemas/` and add the missing property to your YAML file.

### `schema error at $.<field>: must match "pattern"`
- **Cause**: A string does not follow the expected format (e.g. kebab-case or URI pattern).
- **Example**: Using uppercase letters or spaces in an action or feat slug: `slug: "Reactive Strike"`.
- **Fix**: Use lowercase kebab-case: `slug: "reactive-strike"`.

### `YAML parse error: ...`
- **Cause**: Invalid YAML syntax, typically improper indentation, unquoted special characters, or tabs.
- **Example**: Starting a value with `@` without quotes: `feat: @feat.example`.
- **Fix**: Quote references in single or double quotes: `feat: '@feat.example'`. Ensure only 2-space indentation is used (no tabs).

---

## 2. Resource Reference and Link Errors

### `OmenPath reference does not resolve in the archive: @<reference>`
- **Cause**: An `@` shorthand or `omen://` link points to a slug that does not exist.
- **Fix**:
  1. Check for typos in the family name or record slug.
  2. If referencing a record in a different publication, include `?source=<pub-id>`:
     `'@feat.example?source=paizo-pathfinder-player-core'`.
  3. If referencing a record from a book not yet in the archive, declare it in `externalRecords` in `publication.yml`.

### `Unqualified reference resolves to another publication's record: @<reference>`
- **Cause**: An `@` reference omitted `?source=`, but the record is only found in a different publication.
- **Fix**: Add `?source=<pub-id>` to make the publication explicit.

### `Malformed OmenPath reference: <reference>`
- **Cause**: The reference syntax is invalid.
- **Fix**: In structured fields, use `'@family.slug'` or `'@family.slug#member'`. In Markdown prose descriptions, use `omen://family/slug`.

---

## 3. Mechanics and Rule Errors

The full validator reports these errors. `./scripts/validate.sh` runs it where it is available, and otherwise says that only the schemas were checked (see [CONTRIBUTING](../CONTRIBUTING.md#validation-tiers)).

### `mechanics [unknownEffect] Effect <name> is not registered`
- **Cause**: The rule names an effect that does not exist in the referenced mechanics module.
- **Fix**: Check `docs/mechanics.docc/` or `mechanics/*.json` for the exact effect name and module alias.

### `mechanics [missingInput] Input <name> is required`
- **Cause**: An effect requires an input parameter that was not provided in `inputs:`.
- **Fix**: Check the effect's inputs in `docs/mechanics.docc/` and provide the required input in `inputs:`.

### `mechanics [duplicateRuleKey] Two rules share a key`
- **Cause**: Two rule blocks in the same record have the same `key:`.
- **Fix**: Ensure every rule in a file has a distinct, descriptive `key` (e.g., `grant-feat-1`, `grant-feat-2`).

### `mechanics [choiceNameRepeatsRecord]`
- **Cause**: A choice name repeats the enclosing record's slug in its final path segment.
- **Fix**: Name the choice for what it picks, in the singular (e.g., `$.feats.terrain-expertise.terrain` instead of `$.feats.terrain-expertise.terrain-expertise-terrain`). A question that takes several answers (`multiple:`) keeps a plural name.

### `mechanics [retiredFeatNamespace]`
- **Cause**: A choice is named under `$.feat.`, the root a feat's questions had before they moved.
- **Fix**: Rename it under `$.feats.` (`$.feat.assurance.skills` is `$.feats.assurance.skill`), and every read of it.
