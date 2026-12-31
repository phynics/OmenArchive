# Spellcasting Tables and Sources

This document describes the authoring shorthand for spellcasting progression, spell slots, curricula, repertoires, and spellbooks.

## The `spellcasting:` Shorthand Block

A spellcasting class feature defines its progression concisely using a `spellcasting:` block. At compile time, the reader expands this block into explicit rules (`configure-source`, `increase-spell-proficiency`, `grant-slot`, and `allow-known-spells` by level).

```yaml
spellcasting:
  source: { kind: prepared, tradition: arcane, attribute: intelligence }
  slots:                       # The whole row: cantrips, then ranks 1-10
    1: [5, 2]
    2: [5, 3]
    3: [5, 3, 2]               # Omitted levels repeat the previous row
  spellbook:                   # Repertoire or spellbook progression
    1: { cantrips: 10, rank-1: 5 }
    2-20: { any-rank: 2 }      # Or { new-slots: true }
```

### Free Spell Picks

The `spellbook:` counts are the spells the player adds to the repertoire or spellbook for free. A pick is not a question. Each level's picks of one kind expand to one `allow-known-spells` rule that carries the count: the player makes the picks in the collection editor, and the rule grants no spell itself.

| Spellbook entry | Pick | Takes |
|---|---|---|
| `cantrips: 10` | `cantrip` | cantrips |
| `rank-1: 5` | `{rank: 1}` | spells of exactly that rank |
| `any-rank: 2` | `{upTo: N}` | spells of any rank up to `N`, the highest rank of slot the source has at that level |
| `new-slots: true` | `{rank: R}` for each rank that opens | one spell per new slot of that rank (the 10th-rank slot has its own count, `{rank-10: 2}`) |

A key of `spellbook:` is one level (`10`) or a range of two levels (`2-20`), each from 1 to 20. Only one line can give the picks of a level. To give one level inside a range other picks, split the range: `2-9`, `10` and `11-20`. The check refuses any other key, and a level that two lines give.

The rule's `filter` holds what the spells must be: common spells of the source's tradition, or of the tradition of its patron (the witch). A school's curriculum picks come from exactly the spells it lists, uncommon ones included, so its filter is the list. A `choose:` list is one pick from exactly the listed spells, of any rank. The same rule outside a block is written like any other rule:

```yaml
- key: allow-known-spells-1
  effect: spellcasting/allow-known-spells
  level: 3
  inputs:
    source: wizard-spellcasting
    count: 2
    pick: {upTo: 2}
    filter:
      all:
      - {type: spell}
      - {spell.tradition: arcane}
      - {rarity: common}
```

A record has no choice named `$.spellbook.*`; the archive check refuses one.

### Slot Rows

The `slots:` mapping gives all the spell slots a character has at a level, as the book prints the table:
- The first element is the number of prepared cantrips.
- Subsequent elements correspond to spell ranks 1 through 10.
- Levels with identical slot counts can be omitted; the engine repeats the prior row.
- A row can have fewer slots of a rank than the row before. The character loses them at that level. A class with a small table loses its lowest rank when a new one opens:

  ```yaml
  slots:
    3: [5, 2, 1]
    4: [5, 2, 2]
    5: [5, 0, 2, 2]            # The 1st-rank slots go away
  ```

- A row can't have fewer cantrips than the row before, or fewer slots of the highest rank while no higher rank opens. The reader refuses it as a mistake.

Each difference between two rows expands to one `grant-slot` rule. Its `count` is negative where slots go away, and a `grant-slot` rule written by hand can have a negative `count` too. Such a rule can't take away more slots than the source has.

Spells stay in the repertoire or spellbook when their rank's slots go away.

## Slots That Take Only Some Spells

Some slots take only the spells a text names: a cleric's font, a wizard's curriculum. They are a **group** of the source, apart from its other slots of the same rank. The player prepares and spends them on their own.

A block states the group and its spells beside its `slots`. All the slots of the block are the group's:

```yaml
spellcasting:
  source: cleric-spellcasting
  group: font
  only: ['@spell.heal']
  slots:
    1: [0, 4]
    3: [0, 0, 4]
    5: [0, 0, 0, 5]
```

A `grant-slot` rule has the same two inputs:

```yaml
- key: creed-slots-10-3
  effect: spellcasting/grant-slot
  level: 10
  inputs:
    source: cleric-spellcasting
    spellRank: 3
    count: 2
    group: creed
    only: ['@spell.haste?source=paizo-pathfinder-player-core', '@spell.heroism?source=paizo-pathfinder-player-core']
```

- `group` names the slots in kebab-case. The app shows the name as a title ("Font", "Curriculum"), so take the word the text uses. It is written in the rule, never read from a choice.
- `only` lists the spells. In a block, `group` and `only` stand together. In a rule, `only` needs a `group`, and a rule with a `group` alone adds slots to a group that another rule opens, or takes them away.
- A group holds one list for all its ranks. Each rule with `only` adds its spells to it. A slot of the group takes a spell of the list whose own rank isn't higher than the slot's, so a lower spell can be heightened into it.
- To add a spell to a group that another record opens, use `add-spell-list` with the `group`: Versatile Font adds the other of Heal and Harm to the group `font`.
- A caster who prepares from a spellbook or a familiar still needs the spell in it. A caster who prepares from the whole spell list doesn't need the group's spells on that list.
- A spontaneous caster's group is spent like its other slots. The sheet names the spells it takes.

## Slots Traded for Others

Two optional inputs of `grant-slot` make it a trade. `tradedRank` is the rank of the slots the source gives up, and
`tradedCount` is how many. They stand together:

```yaml
- key: bonus-rank-3
  effect: spellcasting/grant-slot
  level: 5
  inputs:
    source: wizard-spellcasting
    spellRank: 3
    count: 1
    tradedRank: {choice: $.wizard.spell-blending.rank-3}
    tradedCount: 2
```

- The trade happens whole or not at all. When the source has fewer slots of the rank than `tradedCount`, the rule gives and takes nothing.
- It takes any slot of the rank, and a [group's](#slots-that-take-only-some-spells) before the others, because those take fewer spells.
- `count: 0` with a trade gives nothing back: the slot is set aside. Give its use in another rule, such as `add-resource-pool`. A `count` of 0 without a trade is refused, and so is a negative `count` with one.
- `tradedRank` is from 1 to 10. A cantrip isn't a spell slot; `spellRank: 0` gives cantrips for a slot.
- When the text lets a slot be used for any spell, a group's slot can't be the one, because it takes only its own spells. Write a negative `count` with no `group`, which takes only slots that take any spell: `spellRank: {choice: …}`, `count: -1`.
- The player chooses the rank each day in a [daily question](rules-and-inputs.md#daily-questions). List only the ranks the text allows: a 10th-rank slot can't be used for more slots.

[Spell Blending](../../src/paizo-pathfinder-player-core/class/wizard/theses/spell-blending.yml) and [Staff Nexus](../../src/paizo-pathfinder-player-core/class/wizard/theses/staff-nexus.yml) trade slots, and [Infinite Possibilities](../../src/paizo-pathfinder-player-core/feat/infinite-possibilities.yml) takes one away.

## Source Linkage and Curricula

When a subclass or archetype adds to an existing spellcasting feature, it names that source by its key rather than redefining it:

```yaml
spellcasting:
  source: wizard-spellcasting
  spellbook:
    from: curriculum
```

The slots and picks then come from the record's own `curriculum:`, which lists the spells of each rank. The check refuses `from: curriculum` in a record without one. It also refuses a `slots:` table beside it: write any other slot of the record as a `grant-slot` rule.

The block's `source` is one of three things: a map (`{kind, tradition, attribute}`) that defines the source, `patron` (another record completes the source with `spellcasting/configure-source`; the word isn't tied to the witch, and the sorcerer, whose bloodline completes it, uses it too), or the key of a source defined elsewhere.

## Source Keys

Every spellcasting source has a **key**: its name in kebab-case, as the book names it. `Wizard Spellcasting` is `wizard-spellcasting`, `Ranger Focus Spells` is `ranger-focus-spells`, `Hag Magic` is `hag-magic`. A rule names its source by the key, in the input `source`:

```yaml
- key: grant-warden-spell
  effect: spellcasting/grant-focus-spell@2
  inputs:
    source: ranger-focus-spells
    spell: {choice: $.feats.masterful-warden.spell}
```

The publication declares each key its records name, once, in `spellcastingSources` of its `publication.yml`, with the ID the engine and the OmenDB store know the source by:

```yaml
spellcastingSources:
  ranger-focus-spells: ad075a6c-56ec-5561-ae46-5a8565022188
  wizard-spellcasting: c78cb906-1cd7-57cc-b713-288becbb7f90
```

- The ID is written here and nowhere else. A record never carries a literal source ID, and the reader refuses a source ID the publication doesn't declare.
- The key is also what a filter names: `{ knownBySource: wizard-spellcasting }`, `{ hasSourceTradition: witch-spellcasting }`. The wire form holds the ID in each place.
- A source is named the same way wherever it appears. The archive check refuses two source names that give one key (`Hag Magic` and `hag  magic`), a source whose key the publication doesn't declare or declares for another ID, and a record that names a key no source defines.
- A source a `spellcasting:` block defines is declared under the key of its feature's name (`wizard-spellcasting`) with the ID the block derives, so the check holds the two together.
- To add a source, choose its key, write a new lowercase UUID for it under `spellcastingSources`, and name the key in the rules.
- To add to a source of another publication (a feat that gives a wizard one more focus spell), declare the same key with the same ID in your own `publication.yml`. The archive check refuses one key with two IDs, and one ID under two keys, and names both files.

A wizard school lists its curriculum spells by rank under `curriculum:`, as `@spell.` references. The slots of its `spellcasting:` block are the group `curriculum`, which takes those spells, so the block of a school states neither `group` nor `only`.

## Witch Patrons and Traditions

A witch's spellcasting source tradition depends on their patron:
- The baseline Witch Spellcasting feature declares `source: patron`.
- Each patron option configures the source tradition (`arcane`, `divine`, `occult`, or `primal`).
- The spellbook picks come from spells matching that patron's tradition.

## Innate Spells vs. Spellcasting Sources

- **Innate Spells**: Handled as inline rules using `spellcasting/grant-innate-spell` or `grant-focus-spell`. Do not model innate spells as class spellcasting slots.
- **Cantrips**: Innate cantrips use `rankPolicy: cantrip` and `castFrequency: atWill`.
- **Daily Innate Spells**: Use `rankPolicy: { fixed: N }` and `castFrequency: { perDay: N }`.
- **A rank that rises**: Write an expression, which gives the rank at each level: `rankPolicy: (add 5 (gte $.level 17))` is 5th rank, and 6th from level 17. It reads what the build knows (the level, a proficiency rank, an answer), not a total of the sheet. A rank that never changes stays `{ fixed: N }`. The sheet marks a result below the spell's own rank or above 10 as not checked.

## Focus pool and spell proficiency

- **Focus pool**: worked out, never written. A character has one Focus Point for each focus spell granted (`spellcasting/grant-focus-spell`, which is the only way to grant one) and the points records add to [`$.focus.points`](character-lists.md#focus-points-without-a-focus-spell), up to 3 in all. A focus cantrip cast at will adds nothing. `$.focus.pool` reads the result: a prerequisite "focus pool" is `{text: focus pool, when: (gte $.focus.pool 1)}`. Domain spells are granted by reading the chosen domain's `domain-spell` or `advanced-domain-spell` field: `spell: $.cleric.domains.domain-spell`.
- **Spell proficiency**: a character has one spell attack and spell DC rank, raised with `spellcasting/increase-spell-proficiency`; each source keeps its own key attribute. A character with an innate source is at least trained.
- **Known spells and the spell list**: `add-known-spell` adds a list of spells the feature names to the repertoire or spellbook; `allow-known-spells` lets the player pick a number of spells for it; `add-spell-list` adds spells to the source's spell list only, or with a `group` to the spells that [group of slots](#slots-that-take-only-some-spells) takes. A feature that does both (the oracle's Divine Access) carries one rule of each.
