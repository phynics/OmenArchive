# How-To: Add a Rule to a Record

This guide explains how to add mechanical logic, stat bonuses, grants, or player choices to an existing record using the `rules:` array.

## 1. Identify the Desired Effect

Browse the native DocC catalog at [`docs/mechanics.docc/`](../mechanics.docc/) or inspect `mechanics/*.json` to find the registered effect that matches your mechanic.

Common effects include:
- `core/add-sense`: Grants a sensory capability like darkvision or low-light vision.
- `core/add-speed`: Sets a movement speed or adds a bonus to a Speed the character has.
- `core/add-modifier@2`: Applies a typed bonus/penalty to rolls, AC, or DCs.
- `core/add-feat`: Grants an additional feat (e.g. at a specific level).

## 2. Check the Effect's Inputs and Identity

Inspect the input parameters for your chosen effect.
- Bare literal inputs (e.g., `bonus: 5`, `kind: status`, `target: ac`) are specified directly under `inputs:`.
- Any input marked with `identity: rule` (such as `selectionId` or `grantId`) is automatically derived by the engine and **must be omitted** from your YAML.

## 3. Author the Rule

Add the `rules:` block to your file. Ensure you assign a unique, descriptive kebab-case `key`:

```yaml
rules:
  - key: darkvision-grant
    effect: core/add-sense@3
    inputs:
      sense: darkvision
```

### Adding a Choice Rule

To prompt the player for a decision, use a `choice:` block instead of `effect:`:

```yaml
rules:
  - key: choice-bonus-language
    choice:
      name: $.feats.multilingual.languages
      label: Bonus Language
      type: core/string
      freeText: true
```

Or a choice over archive records:

```yaml
rules:
  - key: choice-domain-spell
    choice:
      name: $.cleric.domain
      label: Domain Selection
      type: core/domain-id
      records:
        filter: { type: domain }
```

## 4. Validate

```bash
node scripts/check-schemas.mjs src/path/to/file.yml
```

If you have the full validator (see [CONTRIBUTING](../../CONTRIBUTING.md#validation-tiers)), it also checks the rules:
```bash
./scripts/validate.sh
```

In a clone of this repository alone, the script checks only the schemas and says so on its last line. The maintainers run the full validation.

## 5. Commit

```bash
git add src/path/to/file.yml
git commit -m "Add darkvision grant rule to cavern elf heritage"
```
