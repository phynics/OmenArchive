# core/add-perception

Sets or improves the character's proficiency rank in Perception.

Effect `add-perception`, revision 1, from module `me.atkn.omen.pf2e.playercore`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `rank` | `proficiency-rank` | yes |

## Writes

- domain `perception`, name `perception`

## Usage in the archive

Used by 22 rules.

Example, from `paizo-pathfinder-player-core-2/archetype/investigator/feats/master-spotter-investigator.yml`:

```yaml
- effect: core/add-perception
  inputs:
    rank: master
  key: perception-master
```
