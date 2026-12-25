# core/add-to-list

Adds a value to a character list. A list is a set: the same value from two sources is one item with two origins.

Effect `add-to-list`, revision 1, from module `me.atkn.omen.pf2e.playercore`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `list` | `list-path` | yes |
| `value` | `list-item` | yes |

## Writes

- domain `path`, name input `list`

## Usage in the archive

Used by 204 rules.

Example, from `paizo-pathfinder-player-core-2/archetype/alchemist/feats/alchemist-dedication.yml`:

```yaml
- effect: core/add-to-list
  forEach: $.feats.alchemist-dedication.formulas
  inputs:
    list: $.crafting.formulas
    value:
      item: true
  key: learn-choice-feats-alchemist-dedication-formulas
```
