# core/add-weapon-proficiency@4

Grants proficiency in weapons: a filter (category, group, trait, usage, melee or ranged, familiar), a weapon group the player chose (with a category that leaves out advanced weapons, say), or one weapon with every item whose base it is. A rule gives one of three things. rank is a rank; with selfScaling: true it rises when the character's general weapon proficiency does. familiar: true gives familiarity: for proficiency, martial weapons count as simple and advanced weapons as martial. countsAs gives the weapons the rank of another category, up to maxRank. A weapon keeps its own rank where that is better.

Effect `add-weapon-proficiency`, revision 4, from module `me.atkn.omen.pf2e.playercore`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `weapons` | `list-item` | yes |
| `rank` | `proficiency-rank` | no |
| `familiar` | `bool` | no |
| `countsAs` | `weapon-kind` | no |
| `maxRank` | `proficiency-rank` | no |
| `selfScaling` | `bool` | no, default `false` |
| `category` | `weapon-kind` | no |

A rule writes exactly one of `rank` and `familiar` and `countsAs`.

## Writes

- domain `weapon-proficiency`, name `weapon`

## Usage in the archive

Used by 181 rules.

Example, from `paizo-pathfinder-player-core-2/archetype/alchemist/feats/alchemist-dedication.yml`:

```yaml
- effect: core/add-weapon-proficiency@4
  inputs:
    rank: trained
    weapons:
      group: bomb
  key: alchemical-bombs-trained
```
