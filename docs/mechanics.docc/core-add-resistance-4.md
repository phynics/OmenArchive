# core/add-resistance@4

Grants damage resistance against a damage type, which may scale with character level or have exceptions, optionally only in a situation (when) or while a condition on the character holds (requires).

Effect `add-resistance`, revision 4, from module `me.atkn.omen.pf2e.playercore`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `type` | `string` | yes |
| `value` | `sheet-value` | yes |
| `exceptions` | `string` | no, default `""` |
| `when` | `string` | no |
| `requires` | `sheet-value` | no |

## Writes

- domain `resistance`, name input `type`

## Usage in the archive

Used by 57 rules.

Example, from `paizo-pathfinder-player-core-2/ancestry/catfolk/heritages/winter-catfolk.yml`:

```yaml
- effect: core/add-resistance@4
  inputs:
    type: cold
    value: (max 1 (divide $.level 2))
  key: resistance-1
```
