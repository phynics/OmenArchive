# spellcasting/allow-known-spells

Lets the player pick a number of spells for a spellcasting source's repertoire or spellbook in its collection editor; grants none itself.

Effect `allow-known-spells`, revision 1, from module `me.atkn.omen.pf2e.playercore-spellcasting`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `source` | `source-key` | yes |
| `count` | `int` | yes |
| `pick` | `spell-pick` | yes |
| `filter` | `resource-filter` | yes |

`source` is the key of a spellcasting source the publication declares in `spellcastingSources`, such as `ranger-focus-spells`. The wire form calls the input `sourceId` and holds the source's ID.

## Writes

- domain `known-spell-allowance`, name `known-spell-allowance`

## Usage in the archive

Used by 63 rules.

Example, from `paizo-pathfinder-player-core-2/archetype/oracle/feats/basic-oracle-spellcasting.yml`:

```yaml
- effect: spellcasting/allow-known-spells
  inputs:
    count: 1
    filter:
      all:
      - type: spell
      - spell.tradition: divine
      - rarity: common
    pick:
      rank: 1
    source: oracle-archetype-spells
  key: known-4-spell-1
  level: 4
```
