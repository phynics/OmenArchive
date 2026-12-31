# spellcasting/grant-slot

Grants one or more spell slots of a specific spell rank to a spellcasting source. The slots of a group take only the spells named for it, and are counted apart from the source's others. With tradedRank and tradedCount the source gives up that many slots of that rank for them, or gives and gets nothing when it has too few.

Effect `grant-slot`, revision 1, from module `me.atkn.omen.pf2e.playercore-spellcasting`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `source` | `source-key` | yes |
| `spellRank` | `int` | yes |
| `count` | `int` | yes |
| `group` | `string` | no |
| `only` | `spell-id-list` | no |
| `tradedRank` | `int` | no |
| `tradedCount` | `int` | no |

`source` is the key of a spellcasting source the publication declares in `spellcastingSources`, such as `ranger-focus-spells`. The wire form calls the input `sourceId` and holds the source's ID.

## Writes

- domain `spell-slot`, name `spell-slot`

## Usage in the archive

Used by 285 rules.

Example, from `paizo-pathfinder-adventure-path-gatewalkers/archetype/oatia-skysage/feats/oatia-skysage-dedication.yml`:

```yaml
- effect: spellcasting/grant-slot
  inputs:
    count: 2
    source: oatia-skysage-spellcasting
    spellRank: 0
  key: archetype-cantrip-slots
```
