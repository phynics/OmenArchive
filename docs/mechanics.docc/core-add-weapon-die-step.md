# core/add-weapon-die-step

Increases the damage die of a chosen weapon by one step (e.g. 1d4 to 1d6) if it is a simple weapon or 1d4 unarmed attack.

Effect `add-weapon-die-step`, revision 1, from module `me.atkn.omen.pf2e.playercore`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `weapon` | `weapon-reference` | yes |

## Writes

- domain `weapon-die-step`, name `weapon-die-step`

## Usage in the archive

Used by 3 rules.

Example, from `paizo-pathfinder-player-core-2/class/champion/deity-benefits/deific-weapon.yml`:

```yaml
- effect: core/add-weapon-die-step
  inputs:
    weapon:
      choice: $.deity.favored-weapon
  key: deity-favored-weapon-die
```
