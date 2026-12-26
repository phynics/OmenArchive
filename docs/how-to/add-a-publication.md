# How-To: Add a Publication

This guide explains how to register and initialize a new publication directory in OmenArchive.

## 1. Choose the Canonical Publication ID

The publication ID must follow the standard convention: `<publisher>-<game-line>-<title>` in lowercase kebab-case.
Example: `paizo-pathfinder-howl-of-the-wild`

## 2. Create the Directory and `publication.yml`

Create directory `src/{publication-id}/` and add `publication.yml` conforming to [`schemas/publication.schema.json`](../../schemas/publication.schema.json):

```yaml
id: paizo-pathfinder-howl-of-the-wild
publisher: Paizo
title: Pathfinder Howl of the Wild
published: "2024-05-29"
license: ORC
mechanicsModules:
- moduleID: me.atkn.omen.pf2e.playercore
  alias: core
  revision: 1
```

[Archive Format and Repository Layout](../reference/format-and-layout.md#publication-manifests) lists the optional keys, such as `requires`, `externalRecords` and `spellcastingSources`.

## 3. Create Resource Subdirectories

Add subdirectories for the resource families contained in this book:
```bash
mkdir -p src/paizo-pathfinder-howl-of-the-wild/{action,ancestry,archetype,feat,item,spell}
```

## 4. Declare Option Lists (If the Book Has a Class With Options)

Do this step only if the book holds a class whose players pick one of a set, such as a witch's patron.

1. Put each option in `class/{class}/{list}/{slug}.yml`. The file is a feature.
2. Declare the list in `publication.yml`:

   <!-- docs-check: not a whole example — one key of a publication.yml shown on its own -->
   ```yaml
   optionLists:
   - {collection: '@class.shaman.spirits', noun: {one: spirit, other: spirits}}
   ```

3. In the class feature that asks for the option, filter by the list: `{pathPrefix: '@class.shaman.spirits'}`.

To add an option to a class of another publication, don't declare the list again. Put the file in your own publication, in `class/{class}/{list}/`, and list the other publication under `requires`. See [Option Lists of a Class](../reference/format-and-layout.md#option-lists-of-a-class).

## 5. Update Collections (Optional)

If the publication belongs to a core or themed collection, update the relevant file in `collections/` (e.g. `collections/pathfinder-core.yml`).

## 6. Validate

Run the schema check on the new publication:
```bash
node scripts/check-schemas.mjs src/paizo-pathfinder-howl-of-the-wild/publication.yml
```

Verify the whole archive:
```bash
node scripts/check-schemas.mjs
```

## 7. Commit

```bash
git add src/paizo-pathfinder-howl-of-the-wild/
git commit -m "Initialize Howl of the Wild publication manifest"
```
