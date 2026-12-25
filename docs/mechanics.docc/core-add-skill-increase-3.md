# core/add-skill-increase@3

Increases the character's proficiency rank in a skill by one step, up to the specified rank. With until: daily-preparations in place of a skill, the player chooses each day a skill one step below the rank, which has the rank until the next daily preparations: nothing in the character's build changes, and no prerequisite or skill increase counts it. after names the feat whose own daily choice must be made first.

Effect `add-skill-increase`, revision 3, from module `me.atkn.omen.pf2e.playercore`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `rank` | `proficiency-rank` | yes |
| `skill` | `skill` | no |
| `until` | `string` | no |
| `after` | `feat-id` | no |

A rule writes exactly one of `skill` and `until`.

## Writes

- domain `skill`, name input `skill`
- domain `daily-skill`, name input `until`

## Usage in the archive

Used by 219 rules.

Example, from `paizo-pathfinder-player-core-2/ancestry/kholo/heritages/ant-kholo.yml`:

```yaml
- effect: core/add-skill-increase@3
  inputs:
    rank: trained
    skill: deception
  key: deception-trained
```
