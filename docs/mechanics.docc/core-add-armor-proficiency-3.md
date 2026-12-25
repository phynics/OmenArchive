# core/add-armor-proficiency@3

Grants training or another proficiency rank in armor: a category, a category the player chose, or one armor. When selfScaling is true, the rank rises when the character's rank in another category of armor does; a rise in unarmored defense doesn't count.

Effect `add-armor-proficiency`, revision 3, from module `me.atkn.omen.pf2e.playercore`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `armor` | `list-item` | yes |
| `rank` | `proficiency-rank` | yes |
| `selfScaling` | `bool` | no, default `false` |

## Writes

- domain `armor-proficiency`, name `armor`

## Usage in the archive

Used by 82 rules.

Example, from `paizo-pathfinder-player-core-2/archetype/champion/feats/champion-dedication.yml`:

```yaml
- effect: core/add-armor-proficiency@3
  inputs:
    armor:
      category: light
    rank: expert
  key: armor-expert-light
  level: 13
  prerequisites:
  - hasChoice:
      equals:
        type: core/string
        value: light-and-medium
      name: $.feats.champion-dedication.armor
```
