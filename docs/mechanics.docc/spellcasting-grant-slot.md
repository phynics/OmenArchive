# spellcasting/grant-slot

Grants one or more spell slots of a specific spell rank to a spellcasting source.

Effect `grant-slot`, revision 1, from module `me.atkn.omen.pf2e.playercore-spellcasting`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `source` | `source-key` | yes |
| `spellRank` | `int` | yes |
| `count` | `int` | yes |

`source` is the key of a spellcasting source the publication declares in `spellcastingSources`, such as `ranger-focus-spells`. The wire form calls the input `sourceId` and holds the source's ID.

## Writes

- domain `spell-slot`, name `spell-slot`

## Usage in the archive

Used by 112 rules.

Example, from `paizo-pathfinder-player-core-2/archetype/oracle/feats/basic-oracle-spellcasting.yml`:

```yaml
- effect: spellcasting/grant-slot
  inputs:
    count: 1
    source: oracle-archetype-spells
    spellRank: 1
  key: slot-4-1
  level: 4
```
