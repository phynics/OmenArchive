# Moving From Format 7 to Format 8

This note is for a person or a tool that reads archive format 7 and must read format 8. The reference
pages describe the current format; this page says what a format 7 reader must change. The format 7
schemas stay in [format-7-schemas](format-7-schemas/) for one release, so you can compare the two.

## What Format 8 Is

Format 8 adds optional keys and changes one spelling: a condition on a proficiency rank names the rank with a
word ([Ranks in Conditions](#ranks-in-conditions)). It removes and renames nothing else, so any other format 7 record is a format 8
record as it stands. A reader accepts exactly the version it was written for: a format 7 reader refuses a
format 8 archive, and a format 8 reader refuses a format 7 archive.

A reader that knows only format 7 can't read a record that uses a new key, and must not ignore one: a
rule with `companion` is not the character's, and a `disabled` record can't be chosen.

## Rules

| Key | Where | What it says |
|---|---|---|
| `companion` | A rule, and the effect of a case | The rule is a companion's: `companion: animal-companion`, or `companion: {trait: animal-companion}` |
| `asked: on-gain` | A rule | Its prerequisites are judged once, when the record is gained |
| `until: daily-preparations` | A `choice` | The answer holds until the next daily preparations |

- **`$.master`** is new as the root of a read: a companion's rule reads its master's level as
  `$.master.level`. Nothing is defined or written under it.
- **`not`** is accepted in the prerequisites of a rule with `asked: on-gain`. It is still refused in a
  rule without the key.
- **`addTo`** on a question with `companion` gives the `companion` to the rule it expands into.

On the wire the three keys stand where they are written, with the same values: `companion` and `asked`
on the rule, `companion` on a case's effect, and `until` in the choice.

[A Companion's Rules](../reference/rules-and-inputs.md#a-companions-rules),
[Conditions Judged Once](../reference/rules-and-inputs.md#conditions-judged-once) and
[Daily Questions](../reference/rules-and-inputs.md#daily-questions) have the details.

## Ranks in Conditions

A `hasChoice` on a read that holds a proficiency rank takes the rank's word. Format 7 took a whole number, 0 for untrained to 4 for
legendary. The reads are `$.skills.<skill>.rank`, `$.armor.<kind>.rank`, `$.saves.<save>.rank` and `$.spellcasting.proficiency`, also under `$.master`.

| Format 7 | Format 8 |
|---|---|
| `equals: {type: core/int, value: 4}` | `equals: legendary` |
| `oneOf:` with `{type: core/int, value: 0}` and `{type: core/int, value: 1}` | `oneOf: [untrained, trained]` |

A number, a value with a type and `contains` are errors there, and the error names the word to write. The wire form didn't change: it
holds the whole number. A question whose answer is a whole number still takes `{type: core/int, value: 4}`.

## A Field That Not Every Record States

`{choice: $.sorcerer.bloodline, field: bloodline-tradition, ifStated: true}` reads a field of the record that a question
holds, and the rule does nothing for a record that doesn't state the field. On the wire, the source `choiceField` has
`ifStated: true`. A read that every option states stays the bare path.

## Entries That Read Answers

A field of an entry can read an answer in place of a value:

<!-- docs-check: not a whole example — one input on its own -->
```yaml
value:
  entry:
    name: {choice: $.feats.beak.attack}
    damageDice: {type: core/string, value: 1d8}
    traits: {choiceList: $.feats.beak.traits}
```

On the wire, an entry with such a field has the source `entry`. Each field is a value of its own, with a
`valueTypeID` and a `source`. The `valueTypeID` of a field that reads an answer is `list-item`, because the
list's declaration has the type. An entry of literals stays one literal, as in format 7:

<!-- docs-check: not a whole example — the wire form -->
```yaml
valueTypeID: me.atkn.omen.pf2e.playercore/value/list-entry
source:
  kind: entry
  fields:
    name:
      valueTypeID: me.atkn.omen.pf2e.playercore/value/list-item
      source: {kind: choice, name: $.feats.beak.attack}
    damageDice:
      valueTypeID: me.atkn.omen.pf2e.playercore/value/string
      source:
        kind: literal
        value: {typeID: me.atkn.omen.pf2e.playercore/value/string, revision: 1, payload: 1d8}
```

## Records

| Record | New |
|---|---|
| Every record | `status`: `state` (`unconfirmed`, `deprecated` or `disabled`), `reason`, and an optional `replacedBy` |
| Companion | `foundryID`, `rarity`, `traits`, `rules`, `mechanicsScope`, `unsupportedReason`, `unsupportedCategory` |
| Heritage | `traits` |
| Feature | `rarity`, left out when common |
| Action | `specialText` |
| Archetype | `progression.dedicationIgnoresLockOf`: the archetypes that don't hold back its dedication while they have fewer than three feats |
| Feat | `forAny`: `class` or `ancestry`, for a feat that a character of any class or any ancestry can take |
| Item | `spell`, on a consumable, equipment or weapon: the `rank` of the spell it holds, and the `record` it is sold with |
| Item | `material` in `details.weapon`, `details.armor` and `details.shield`: what the item is made of |
| Item | `material` in `details.equipment`: a material that is put on another item. The block has a `rune` or a `material` |
| Item | `uses` in `details.consumable` goes up to 10,000. It was 1,000 |

[Family Conventions](../reference/family-conventions.md) has an example of each.

In the items, 182 records state a `spell` and 51 a `material`:

- The ten scrolls and 78 wands hold any spell of a `rank`, and 94 wands name the spell they are sold with. An item with the
  trait `scroll` and no `spell` is refused.
- Every wand that was a `consumable` with one use is now `equipment` without `uses`, 118 records: a wand casts its spell once a
  day and isn't used up. A reader that kept a count of its uses should drop it.
- 16 wands cast a spell that isn't in the archive, so they have no `spell`, and their `unsupportedReason` says so.
- 51 wands take only some spells. Only their text and their `unsupportedReason` say so.
- A record with a `material` keeps its own numbers, which are those of the finished item.
- 58 new records hold a material to put on another item: 52 in GM Core and 6, of dragonhide, in Player Core 2. Each is one
  material, one grade and one kind of item, such as Silver Weapon (Low-Grade). A shield's record states the Hardness and the
  Hit Points the shield then has, and `base` when it fits one shield only. They have no `foundryID`.

Ten records use the new keys: seven versatile heritages state their `traits`, two champion causes are
`uncommon`, and Gain Contact's special text moved out of its `description`.

## Spell Slots That Take Only Some Spells

A `spellcasting:` block and a `spellcasting/grant-slot` rule have two new optional keys. `group` names slots that stand apart
from the source's others, and `only` lists the spells they take. `spellcasting/add-spell-list` has an optional `group`, which
adds its spells to that group instead of the source's spell list.

```yaml
spellcasting:
  source: cleric-spellcasting
  group: font
  only: ['@spell.heal']
  slots: {1: [0, 4], 3: [0, 0, 4]}
```

- The slots a wizard school's block gives are now the group `curriculum`, with the spells of the school's `curriculum:`. The
  authored records didn't change: the inputs are in the rules the block expands into.
- A cleric's font was a number of daily castings of one spell (`grant-spell`). It is now slots of the group `font`.
- A reader that ignores the two keys counts these slots with the others and lets any spell into them.

[Slots That Take Only Some Spells](../reference/spellcasting.md#slots-that-take-only-some-spells) has the details.

## Spell Slots Traded for Others

A `spellcasting/grant-slot` rule has two more optional inputs, which stand together. The source gives up `tradedCount` slots of
the rank `tradedRank` for the slots the rule grants, or changes nothing when it has too few. With a trade, `count` can be 0.

```yaml
inputs: {source: wizard-spellcasting, spellRank: 3, count: 1, tradedRank: {choice: $.wizard.spell-blending.rank-3}, tradedCount: 2}
```

A reader that ignores the two inputs grants the slots and keeps the ones traded for them. Spell Blending and Staff Nexus use them.
[Slots Traded for Others](../reference/spellcasting.md#slots-traded-for-others) has the details.

## Publications

- **`kind`** is optional and says what sort of book it is: `rulebook`, `setting`, `adventure` or
  `players-guide`. The four books of the archive are each a `rulebook`.
- **`incompleteFamilies`** is optional and lists the kinds of record that the book doesn't have all of
  yet: `incompleteFamilies: [class, feat]`.
- **Heritages for another book's ancestry.** A book that names the ancestry's book in `requires` can hold
  `ancestry/<ancestry>/heritages/<name>.yml` without the ancestry itself. The path is
  `omen://ancestry/<ancestry>/heritages/<name>?source=<book>`, with the heritage's own book. A reader that
  looks for each ancestry's heritages inside the ancestry's book has to look in the other books too.

## The Core Mechanics Descriptor

- **`{records: omen://}`** is a new type for a field of an engine list: a record of any kind.
- **`precious-material`** is a new vocabulary: `adamantine`, `cold-iron`, `dawnsilver`, `dragonhide`,
  `duskwood`, `orichalcum` and `silver`. Three books add terms: `siccatite`, `inubrix`, `throneglass` and `peachwood`.
- **`item-usage`** has five terms more, from two books: `metal-weapons`, `wooden-weapons`, `metal-armor` and `wooden-armor` in
  GM Core, and `leather-hide-and-plate-armor` in Player Core 2. They say what a material is put on.
- **`size`** is a new closed vocabulary and a value type: `tiny`, `small`, `medium`, `large`, `huge` and `gargantuan`.
- **`$.size.changes`** is a new list the engine reads. An entry has `size`, the size a record gives in place of the
  ancestry's, or `step`, a number of sizes larger, with an optional `max`.
- **`$.feats.<feat>.given-by-another`** is a new read: 1 when another record gives the character that feat, else 0.
- **`$.class-features.<feature>.held`** is a new read: 1 when the character has a class feature of that file name, from any class and
  any book, else 0. A question or a list can no longer be named under `$.class-features`.
- **`$.weapons.<weapon>.rank`** is a new read: the proficiency rank in a weapon category, or the best rank with a weapon of a group or with one
  weapon; `any` is the best of all. **`$.weapons.<category>.<group>.rank`** is the best rank with a weapon that is in both. **`$.skills.lore.rank`** is the best rank among the Lore skills.
- **`$.spellcasting.slot-rank`** is a new read: the highest rank of spell slot the character has, 0 with none.
- **`$.spellcasting.<any, focus, innate or list>.traditions`** and **`$.spellcasting.innate.<ancestry>.traditions`** are new lists to read:
  the traditions of the character's spells, and those of the innate spells an ancestry's heritages and feats give.
- **`$.heritage.versatile`** is a new read: 1 when the heritage is a versatile one, else 0.
- **A feat's prerequisite** takes the field of a list's items in `hasChoice`, as a rule's does:
  `hasChoice: {name: '$.strikes.unarmed[].name', contains: {type: core/string, value: claw}}`.
- **`$.archetype.early-dedications`** is a new list the engine reads. An item is a dedication feat that a record gives even if
  the character hasn't taken enough feats from an earlier archetype. The record gives the feat with `core/add-feat` too.
- **`$.strikes.changes`** is a new list the engine reads. An entry changes Strikes the character has: `attack`, `weapon` or
  `weapons` says which, and `damageDice`, `dieStep`, `addTraits`, `removeTraits` and `range` say what changes. `from`, alone or
  beside `attack`, names the record that gives the attack. `when` is
  optional. The records whose attack changes were notes use it.
- **`$.focus.points`** is a new list the engine reads, of the spellcasting descriptor. An item is a whole number: the Focus Points
  a record gives without a focus spell.
- **`$.focus.pool`** is a new read: the most Focus Points the character's focus pool holds, 0 to 3.
- **`rankPolicy`** of `grant-spell` and `grant-innate-spell` also takes an expression, for a rank that rises with the level or
  a proficiency rank. A bare number is refused: `{fixed: 5}` says it.
- **`$.strikes.unarmed`** has a new optional field, `range`, the range increment in feet.
- **`companion-id`** is a new value type, a reference to a companion record. The `feature` input of
  `add-feature` accepts it, as it accepts a `heritage-id`. The effect's revision didn't change.
