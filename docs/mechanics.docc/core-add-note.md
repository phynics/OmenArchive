# core/add-note

Adds a note to the rolls it targets, optionally only in a situation the player toggles (when) or while a condition on the character holds (requires). A change to the degree of success is a note.

Effect `add-note`, revision 1, from module `me.atkn.omen.pf2e.playercore`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `target` | `roll-description` | yes |
| `text` | `string` | yes |
| `when` | `string` | no |
| `requires` | `sheet-value` | no |

## Writes

- domain `roll-modifier`, name `play-annotation`

## Usage in the archive

Used by 284 rules.

Example, from `paizo-pathfinder-gm-core/item/astral-greater.yml`:

```yaml
- effect: core/add-note
  inputs:
    target: strike-damage
    text: The Strike has the effects of a ghost touch rune and deals an extra 1d6
      spirit damage. It deals no damage to a possessed creature. On a critical hit
      against a creature possessing another, it must succeed at a DC 36 Will save
      or be expelled and unable to possess a creature for 1d4 rounds. This damage
      ignores the target's spirit resistance.
  key: strike-damage-note
```
