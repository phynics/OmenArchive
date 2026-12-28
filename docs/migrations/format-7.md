# Moving From Format 6 to Format 7

This note is for a person or a tool that reads archive format 6 and must read format 7. It lists every
change to the schemas and to the core mechanics descriptor. The reference pages describe the current
format; this page says what a format 6 reader must change. The format 7 schemas are in
[format-7-schemas](format-7-schemas/), and the format 6 schemas are in the repository's history.

## What Format 7 Is

Four kinds of change make the version:

- **One version number.** `schemas/archive-format.json` says `"version": 7` and no longer has an `epoch`.
  A reader accepts exactly the version it was written for, so a format 6 reader refuses a format 7
  archive, and a format 7 reader refuses a format 6 archive.
- **Plain words and references.** Traits, feat types, item usages and fact names are plain words, and a
  field that names another record holds an `@` reference.
- **Closed records.** Items, spells and class weapon proficiency list their keys. Leftovers of the
  upstream data are gone.
- **New facts.** Items state their runes, bonuses, base item and armor group. A book declares its
  classes' option lists.

No record moved. Every record path, ID and `foundryID` is the same as in format 6. Two records are new:
the cleric's [healing and harmful fonts](#divine-font).

## Publications

`customGroups` is gone from `archive-format.json`. The book that holds a class declares the class's
option lists in its `publication.yml`:

```yaml
license: ORC
optionLists:
- collection: '@class.witch.patrons'
  noun: {one: patron, other: patrons}
```

- **`optionLists`.** `collection` is `@class.<class>.<list>`; a list can't be named `features`. `noun`
  is optional and needs both words. A book declares lists only for a class it holds, and one list once.
- **Contributions.** A book that names the class's book in `requires` can add records under
  `class/<class>/<list>/`, and doesn't declare the list again.
- **`license`** is optional. The only accepted value is `ORC`.
- **An unused list.** The cleric's `deities` list had no records and is gone.

[Option Lists of a Class](../reference/format-and-layout.md#option-lists-of-a-class) has the rules.

## Filters

| Format 6 | Format 7 |
|---|---|
| `{trait: classTrait-wizard}`, `{trait: ancestryTrait-elf}` | `{trait: wizard}`, `{trait: elf}` |
| `{trait: systemTrait-class}`, `{trait: systemTrait-ancestry}` | `{feat.type: class}`, `{feat.type: ancestry}` |
| `{trait: systemTrait-skill}`, `{trait: systemTrait-general}` | `{trait: skill}`, `{trait: general}` |
| `{trait: systemTrait-multiclassDedication}` | `{trait: multiclass}` |
| `{name: humanoid form}` | `{id: '@spell.humanoid-form'}` |
| `{characterHasFeat: brine may}` | `{characterHasFeat: '@feat.brine-may'}` |
| `{metadata: {key: …, value: …}}` | Gone; no record used it |

- **`pathPrefix`** without `?source=` now reaches every book. With `?source=` it reaches that one book,
  which can be the file's own. In format 6 an unqualified prefix meant the file's own book, and the wire
  form carried its `?source=`.
- **`maxLevel`** is a number, or an expression that reads only `$.level`: `{maxLevel: $.level}`. The
  expression stands only in the filter of a `records` choice. It is worked out at the level the record is
  taken at, rounded down.
- **Dotted keys** are a closed list: `spell.category`, `spell.tradition`, `item.kind`,
  `item.formula-family` and `feat.type`. `fact.<name>` stays a kind of its own.
- **Record traits** follow the same rule: a `traits` entry with one of the three prefixes is refused.

## Facts

A fact name is kebab case, in its declaration, in a record, in a filter and in a read. The two names
that weren't are `domain-spell` (was `domainSpell`) and `advanced-domain-spell` (was
`advancedDomainSpell`).

## Prerequisites

- **`not`** is new on a feat's prerequisites: `not: {hasClassWithName: rogue}`. It holds one condition,
  which can be an `allOf` or an `anyOf`, and never an `unsupported`. A rule's `prerequisites` don't take
  it. A class exclusion can't be worked out while the character has no class. The 16 multiclass
  dedications use it in place of a list of the other classes.
- **`has`** takes a record reference and no other text.

## Choices

- **`allowedFrom`** and **`lockedReason`** are new and go together. The question lists every option and
  locks those that aren't on the list, with the reason. `optionsFrom` still leaves an option out.
- **The `{choice: $.x, field: y}` input** is gone. Read the field with `$.x.y`.

### Divine Font

The cleric's Divine Font question offers two records, `class/cleric/divine-fonts/healing-font` and
`class/cleric/divine-fonts/harmful-font`, in place of two words. It locks the font that the deity
doesn't allow.

## Record Fields

| Record | Format 6 | Format 7 |
|---|---|---|
| Background | `skillFeat: steady balance` | `skillFeat: '@feat.steady-balance'`, also in a variant |
| Archetype | `entryFeat: omen://archetype/duelist/feats/duelist-dedication?source=…` | `entryFeat: '@archetype.duelist.feats.duelist-dedication'`, always the archetype's own feat |
| Archetype | `countsFeatsFrom` and `dedicationLockExceptions` hold names | They hold `@archetype.` references |
| Archetype | `configuration`, `progression.requires`, `progression.excludes` | Gone; no record used them |
| Feature | `grantedSpells[].spell` and `curriculum[].spells[]` hold `omen://` links | They hold `@spell.` references |
| Feat | `level` starts at 1 | `level` starts at 0 |
| Feat | `alternateLevels` | Gone; no record used it |
| Ancestry | `speed` is 15 to 40 | `speed` is 5 to 40 |

A reference without `?source=` means the file's own book, as everywhere. The wire form keeps its full
`omen://` links for `entryFeat`, `grantedSpells` and `curriculum`.

### Class Weapon Proficiency

`weaponProficiency` is closed to `unarmed`, `simple`, `martial`, `advanced` and `other`. `other` is a
list of filters, each with a rank:

```yaml
weaponProficiency:
  unarmed: trained
  simple: trained
  martial: untrained
  advanced: untrained
  other:
  - {weapons: {group: bomb}, rank: trained}
```

It replaces the alchemist's `Alchemical Bombs: trained`. The cleric's `Deity's favored weapon: trained`
is gone, because a rule of the deity already gives it.

## Spells

<!-- docs-check: not a whole example — the two formats side by side -->
```yaml
# format 6                       # format 7
time: '2'                        action:
action:                            count: two_actions
  count: two_actions             damage:
damage:                          - formula: 6d10
  5hgRJg7CfV9pZSUa:                type: bludgeoning
    formula: 6d10                  heightened: 1d10
    kinds: [damage]              heightening:
    type: bludgeoning              interval: 1
heightening:                       type: interval
  damage:
    5hgRJg7CfV9pZSUa: 1d10
  interval: 1
  type: interval
```

- **`damage`** is a list. `kinds` is left out when it is `[damage]`. `heightened` is what each interval
  adds to that entry, and replaces `heightening.damage`.
- **`heightening.levels.<rank>.damage`** is new. It holds the whole damage list of that rank. The level's
  `description` is gone.
- **`time`** is left out when `action.count` says it, and the two together are refused.
- **`action`** is closed to `count`, `trigger`, `frequency`, `criticalSuccess`, `success`, `failure` and
  `criticalFailure`. `count: other` is gone: write `time`. `action.requirements` is gone: `requirements`
  at the top of the record says it.
- **`defense.passive`** is `ac`, `fortitude-dc`, `reflex-dc` or `will-dc`. `defense.attack` is gone.
- **`diagnostics`** is gone. A spell with a real gap has an `unsupportedReason`.

## Items

### Fields That Changed

- **`physical.quantity`** is left out when it is 1, and **`physical.size`** when it is `medium`. The
  sizes are `tiny`, `small`, `medium`, `large`, `huge` and `gargantuan`. The wire form writes both.
- **`physical.hardness`** and **`physical.hitPoints`** are at least 1 and left out when there is none. A
  shield states them only in `details.shield`.
- **`physical.usage`** is a term of the new `item-usage` vocabulary. The words are spelled out:
  `worncloak` is `worn-cloak`, `etched-onto-a-weapon` is `etched-onto-weapon`, and
  `held-in-one-plus-hands` is `held-in-one-or-more-hands`. A book adds a term with `extends`.
- **`details`** has one block, the one of the item's `type`. Equipment, treasure and a kit leave
  `details` out when their block would be empty.
- **`reload`** is a number as text, and is left out for a weapon that doesn't reload (it was `'-'`).
- **`category`** of a weapon or armor is a closed list, and `damage` is an amount and a type
  (`1d8 slashing`). The archive check compares weapon groups and damage types with the vocabularies.
- **Gone:** `details.equipment.category` and `details.treasure.value`, which repeated the price.

### New Fields

| Field | Where | What it says |
|---|---|---|
| `base` | A weapon, armor or shield | The name of the item it is built on: `base: longsword` |
| `base` | `details.equipment`, beside `rune` | The name of the weaker property rune that this one replaces: `base: flaming` |
| `group` | Armor | A term of the new `armor-group` vocabulary: `group: plate` |
| `runes` | A weapon, armor or shield | The runes built into it: `potency`, `striking`, `resilient`, `reinforcing`, `property` |
| `specific: true` | A weapon, armor or shield | It takes no other property runes |
| `bonus`, `splash`, `persistent` | A weapon | Its item bonus to attack rolls, splash damage and persistent damage |
| `rune` | `details.equipment` | What a loose rune is, and what it goes onto |
| `apex` | The top of the record | The attribute an apex item raises, spelled out: `apex: constitution` |

An item holds one version of a property rune. The version with the highest `level` applies, and etching
it replaces a weaker one. The greater energy-resistant rune has no `base`, because armor can hold several
energy-resistant runes. [Items](../reference/family-conventions.md#10-items-and-equipment) has the details of each field.

## Effects and Reads

| Format 6 | Format 7 |
|---|---|
| `add-weapon-proficiency@3` with `selfScaling` for familiarity | `add-weapon-proficiency@4` with one of `rank`, `familiar: true` and `countsAs`, and an optional `maxRank` |
| `add-resistance@3` | `add-resistance@4`, with an optional `requires`: a condition the sheet reads |

- **A weapon filter** also takes `trait`, `usage`, `range` and `familiar`. `{trait: elf}` replaces a rule
  for each elf weapon. A rule for one weapon or armor also covers the items whose `base` it is.
- **Reads.** `$.armor.worn.group` is the worn armor's group, and `$.armor.worn.potency` its potency rune.
  `$.armor.worn.check-penalty` and `$.armor.worn.speed-penalty` are what it takes off skill checks and Speed.
- **Vocabularies.** `item-usage` and `armor-group` are new, and `damage-type` has the term
  `critical-hits`.
- **A rune's `rules`** reach only the weapon the rune is on, or the character who wears the armor.

A rule's `key` is the same as in format 6, except where a record's rules were rewritten: weapon
familiarity, armor specialization, Divine Font, Skillful Lessons and Stylish Tricks.

## Text

Text is never empty or only spaces: names, descriptions, traits, reasons, prerequisite texts, labels,
and the texts of actions, spells and items. The schemas say so with `minLength: 1` and
`"pattern": "\\S"`; in format 6 they let a space through that the archive check refused. A background's
`loreSkill: ''` stays, and means a Lore the player chooses.
