# core/add-speed@2

Sets the character's Speed in a movement type (land, climb, swim, fly or burrow), or adds a bonus or penalty in feet to a Speed the character has. A Speed other than land may be worked out from the land Speed ($.speed.land) or hold only in a situation (when).

Effect `add-speed`, revision 2, from module `me.atkn.omen.pf2e.playercore`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `movement` | `string` | yes |
| `speed` | `sheet-value` | no |
| `bonus` | `int` | no |
| `when` | `string` | no |

## Writes

- domain `speed`, name `speed`

## Usage in the archive

Used by 129 rules.

Example, from `paizo-pathfinder-201-pactbreaker/archetype/verduran-shadow/feats/canopy-predator.yml`:

```yaml
- effect: core/add-speed@2
  inputs:
    movement: climb
    speed: 15
    when: when moving through trees, vines and other foliage
  key: climb-speed
```
