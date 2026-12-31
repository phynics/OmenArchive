# spellcasting/add-spell-list

Expands a spellcasting source's available spell list with an additional list of spells, or, with a group, the spells that the slots of that group take.

Effect `add-spell-list`, revision 1, from module `me.atkn.omen.pf2e.playercore-spellcasting`.

## Inputs

| Input | Type | Required |
|---|---|---|
| `source` | `source-key` | yes |
| `spells` | `spell-id-list` | yes |
| `group` | `string` | no |

`source` is the key of a spellcasting source the publication declares in `spellcastingSources`, such as `ranger-focus-spells`. The wire form calls the input `sourceId` and holds the source's ID.

## Writes

- domain `spell-list`, name `spell-list`

## Usage in the archive

Used by 23 rules.

Example, from `paizo-pathfinder-dark-archive-remastered/feat/forgotten-presence.yml`:

```yaml
- effect: spellcasting/add-spell-list
  inputs:
    source: druid-spellcasting
    spells:
    - '@spell.rewrite-memory?source=paizo-pathfinder-player-core'
  key: rewrite-memory-spell-list
```
