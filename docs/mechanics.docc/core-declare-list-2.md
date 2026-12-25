# core/declare-list@2

Declares a character list: a named, typed set of items that other rules add to and read (e.g. the skills a character has Assurance in). Declaring the same list again with the same type changes nothing.

Effect `declare-list`, revision 2, from module `me.atkn.omen.pf2e.playercore`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `list` | `list-path` | yes |
| `valueType` | `list-value-type` | yes |
| `label` | `string` | no |
| `display` | `list-display` | no |

## Writes

- domain `path`, name input `list`

## Usage in the archive

Used by 27 rules.

Example, from `paizo-pathfinder-player-core-2/archetype/champion/feats/champion-dedication.yml`:

```yaml
- effect: core/declare-list@2
  inputs:
    list: $.feats.champion-dedication.armor-options
    valueType: core/string
  key: options-armor
  level: 2
```
