# core/add-feature@2

Grants a class, ancestry, or general feature to the character by its canonical identifier, or the rules of a heritage the character does not hold (Elf Atavism).

Effect `add-feature`, revision 2, from module `me.atkn.omen.pf2e.playercore`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `feature` | `feature-id` | yes |

## Writes

- domain `record`, name input `feature`

## Usage in the archive

Used by 84 rules.

Example, from `paizo-pathfinder-player-core-2/archetype/barbarian/feats/barbarian-dedication.yml`:

```yaml
- effect: core/add-feature@2
  inputs:
    feature: '@class.barbarian.features.rage'
  key: grant-features-rage
```
