# Family Conventions

This document specifies directory conventions, schemas, and authoring guidelines for each of the 13 resource families in OmenArchive.

## Fields left out when empty

A file leaves out a field that is empty or has its usual value, and the reader puts the value back. The fields are
`traits` (actions, spells, items, feats, features), `traditions` (spells), `description` (items and feats),
`grantedSkills` (classes), `languageAccess` (ancestries), `attributes.chooseFrom` (backgrounds),
`physical.quantity: 1`, `physical.size: medium` and `details.kit.contents` (items), the two members of a feat's
`repeatPolicy` (`instanceLevelGates`, `maxCount`, so a feat with no limit has
`repeatPolicy: {}`), and `details` of an `equipment`, `treasure` or `kit` item that has nothing to state. A background's `loreSkill` is not on this list:
some backgrounds have no key and others have it empty, and the two mean different things, so an empty
one is written `loreSkill: ''`. A background with no skill feat to name leaves out `skillFeat`.
The archive check rejects an empty array.

## Traits

A trait is the word the book prints: `wizard`, `gnome`, `skill`, `two-hand-d8`. A word that states its kind
(`classTrait-wizard`, `ancestryTrait-gnome`, `systemTrait-skill`) is refused, in a record and in a filter.
To ask for class feats or ancestry feats, filter on the feat's type: `{ feat.type: class }`.

## Status

From format 8 any record can say how it stands. A record without `status` is current.

<!-- docs-check: not a whole example — one key of a record -->
```yaml
status:
  state: deprecated
  reason: The remastered version replaces it.
  replacedBy: '@feat.fleet'
```

- **`state`** is `unconfirmed` (its rules wait for an answer from the publisher), `deprecated` (another record replaces it,
  or it is no longer recommended) or `disabled` (it can't be chosen). A class, ancestry, heritage or background can't be
  `disabled`.
- **`reason`** is required, and written for a player.
- **`replacedBy`** is optional, and refused on an `unconfirmed` record. It names a record of the same family that is neither
  deprecated nor disabled itself. A versatile heritage can replace an ancestry's heritage, and a class's option counts as a
  feature.

A refresh keeps the key. A rule that gives a disabled record is a warning.

---

## 1. Actions

- **Path**: `src/{pub}/action/{slug}.yml`
- **Schema**: [`schemas/character-action.schema.json`](../../schemas/character-action.schema.json)

```yaml
name: administer first aid
description: |
  You perform first aid on an adjacent creature...
traits:
  - manipulate
  - skill
count: two_actions
requirements: You're wearing or holding a Healer's Toolkit.
success: |
  If you're trying to stabilize...
criticalFailure: |
  If you were trying to stabilize...
```

Action fields include: `count` (`one_action`, `two_actions`, `three_actions`, `reaction`, `free_action`), `requirements`, `trigger`, `frequency`, `success`, `criticalSuccess`, `failure`, and `criticalFailure`. From format 8, `specialText` holds the printed Special entry.

The Learn a Spell action also has `learning`, the printed Learning a Spell table: what one more spell costs, by spell rank.

```yaml
learning:
  hoursPerRank: 1          # Hours the learning takes for each rank of the spell
  ranks:                   # Rank 1 also prices a cantrip
    1: {price: 2, dc: 15}  # price in gold pieces, typical skill DC
    2: {price: 6, dc: 18}
```

A rank is a whole number from 1 to 10, and every row has both a `price` and a `dc`.

---

## 2. Spells

- **Path**: `src/{pub}/spell/{slug}.yml`
- **Schema**: [`schemas/character-spell.schema.json`](../../schemas/character-spell.schema.json)

```yaml
name: fireball
rank: 3
rarity: common
category: spell
traditions:
  - arcane
  - primal
traits:
  - concentrate
  - fire
  - manipulate
description: |
  A roaring blast of fire erupts...
```

- `rank` is `0` for cantrips and `1`–`10` for ranked spells.
- `category` is one of `spell`, `cantrip`, `focus`, or `ritual`.
- Traditions (`arcane`, `divine`, `occult`, `primal`) stay in `traditions`.
- `defense` is an object, never a bare word: `defense: reflex` is refused. A basic Reflex save is written as below; the schema lists the other keys. `passive` is the DC the caster rolls against: `ac`, `fortitude-dc`, `reflex-dc` or `will-dc`.
- The casting time is stated once. `action.count` says it in actions (`two_actions`, `reaction`); any other casting time goes in `time` (`10 minutes`), and a spell with both is refused.
- `action` also takes a `trigger`, a `frequency` and the four degrees of success (`criticalSuccess`, `success`, `failure`, `criticalFailure`). What the spell requires goes in the record's own `requirements`.
- `damage` is a list, one entry for each part, with a `formula` and a `type`. `kinds` says whether the part is `damage`, `healing` or both; leave it out for `[damage]`. `category` names a special kind of damage, such as `persistent`.
- A spell heightened by an interval states what each interval adds to a part as that part's `heightened`. A spell heightened at fixed ranks states what changes in `heightening.levels`, by rank: `range`, `target`, `area`, or `damage`. A rank's `damage` replaces the whole list, so it repeats a part that doesn't change.

```yaml
name: acid grip
rank: 2
rarity: common
category: spell
traits:
- acid
- concentrate
- manipulate
traditions:
- arcane
- primal
defense:
  basic: true
  save: reflex
damage:
- formula: 2d8
  type: acid
  heightened: 2d8
heightening:
  interval: 2
  type: interval
description: |
  Your hand drips acid...
```

A spell with an interval, and one with a fixed rank:

<!-- docs-check: not a whole example — two spells' damage and heightening alone -->
```yaml
damage:
- formula: 6d6
  type: fire
  heightened: 2d6
heightening:
  interval: 1
  type: interval
---
damage:
- formula: 1d8
  type: vitality
  kinds: [damage, healing]
heightening:
  levels:
    8:
      damage:
      - {formula: 1d10, type: vitality, kinds: [damage, healing]}
    9:
      damage:
      - {formula: 1d12, type: vitality, kinds: [damage, healing]}
  type: fixed
```

---

## 3. Ancestries

- **Base ancestry**: `src/{pub}/ancestry/{ancestry}/{ancestry}.yml`
- **Ancestry features**: `src/{pub}/ancestry/{ancestry}/features/{slug}.yml`
- **Schemas**: [`schemas/character-ancestry.schema.json`](../../schemas/character-ancestry.schema.json) and [`schemas/character-feature.schema.json`](../../schemas/character-feature.schema.json)

```yaml
name: elf
rarity: common
description: |
  Elves are tall, long-lived people of curious minds and graceful bearing.
hitPoints: 6
traits:
  - elf
  - humanoid
attributes:
  freeBoosts: 1
  strength: neutral
  dexterity: boost
  constitution: flaw
  intelligence: boost
  wisdom: neutral
  charisma: neutral
languages:
  - elven
  - common
additionalLanguages: 0
speed: 30
vision: low-light
size: medium
```

Base ancestry stats live in `{ancestry}.yml`. Core fixed ancestry traits and features live under `features/`.

---

## 4. Conditions

- **Path**: `src/{pub}/condition/{slug}.yml`
- **Schema**: [`schemas/character-condition.schema.json`](../../schemas/character-condition.schema.json)

```yaml
name: frightened
valued: true
group: attitudes
description: |
  You're gripped by fear and struggle to act effectively...
```

- `valued`: `true` when the condition takes a numerical value (`frightened 2`).
- Conditions describe rule effects that other records link to (`omen://condition/frightened`).

---

## 5. Backgrounds

- **Path**: `src/{pub}/background/{slug}.yml`
- **Schema**: [`schemas/character-background.schema.json`](../../schemas/character-background.schema.json)

```yaml
name: bandit
description: |
  You eked out a living preying on travelers...
attributes:
  freeBoosts: 1
  chooseFrom:
    - charisma
    - dexterity
skillOption:
  - intimidation
loreSkill: plains
skillFeat: '@feat.group-coercion'
```

`skillFeat` is a [reference](identities-and-references.md) to a feat, with `?source=` when another publication holds it. Backgrounds with alternate choices use a `variants` array. `loreSkill` is set to `""` when the player or GM chooses the specific lore topic.

---

## 6. Classes

- **Base class**: `src/{pub}/class/{class}/{class}.yml`
- **Class features**: `src/{pub}/class/{class}/features/{slug}.yml`
- **Schemas**: [`schemas/character-class.schema.json`](../../schemas/character-class.schema.json) and [`schemas/character-feature.schema.json`](../../schemas/character-feature.schema.json)

```yaml
name: fighter
rarity: common
description: |
  Fighting for honor, greed, loyalty, or simply the thrill of battle, you are an undisputed master of weaponry.
keyAttribute:
  - dexterity
  - strength
hitPoints: 10
gainsFeatAtFirstLevel: true
armorProficiency:
  heavy: trained
  unarmored: trained
  light: trained
  medium: trained
weaponProficiency:
  advanced: trained
  martial: expert
  simple: expert
  unarmed: expert
savingThrowProficiency:
  fortitude: expert
  reflex: expert
  will: trained
perceptionProficiency: expert
additionalSkillCount: 3
```

`weaponProficiency` has the four categories, and `other` for any further weapons: a list of a weapon filter (`category`, `group` or both, as `core/add-weapon-proficiency` takes them) and its rank. A filter with no `category` includes advanced weapons. The alchemist's bombs:

```yaml
weaponProficiency:
  advanced: untrained
  martial: untrained
  other:
  - {weapons: {group: bomb}, rank: trained}
  simple: trained
  unarmed: trained
```

A rank that follows a choice, such as the deity's favored weapon, is a rule of the record that makes the choice, not a line here.

Perception is a statistic of its own, not a saving throw: from format 6 a class states `perceptionProficiency` beside the three saving throws.

Class options live in custom child directories (such as `muses/` for bards, `rackets/` for rogues, `schools/` for wizards, and `patrons/` for witches). The publication that holds the class declares each list in `optionLists`.

---

## 7. Feats

- **Path**: `src/{pub}/feat/{slug}.yml`
- **Schema**: [`schemas/character-feat.schema.json`](../../schemas/character-feat.schema.json)

```yaml
name: fleet
level: 1
rarity: common
type: general
traits:
  - general
description: |
  You move faster on foot. You gain a +5-foot status bonus to your Speed.
```

Feats can include `prerequisites`, `relatedArchetype`, `specialText`, `repeatPolicy`, and `action`.

A class feat has the trait of its class, and an ancestry feat the trait of its ancestry. From format 8, a feat that a character of any class or any ancestry can take says so with `forAny`, which is the same word as its `type`:

<!-- docs-check: not a whole example — two fields on their own -->
```yaml
type: class
forAny: class
```

Such a feat gains the trait of the class or ancestry of the character that takes it, so the record has no such trait. `forAny` doesn't stand for a forgotten trait, or for a feat that only another record gives.

`repeatPolicy` marks a feat that can be taken more than once. `maxCount` is the number of copies, and `{}` is no limit.
`instanceLevelGates` gives the level from which a further copy is open, as in Major Lesson:

<!-- docs-check: not a whole example — one field on its own -->
```yaml
repeatPolicy:
  maxCount: 3
  instanceLevelGates:
  - instanceNumber: 2
    minimumLevel: 14
  - instanceNumber: 3
    minimumLevel: 18
```

A feat that can be taken only at 1st level has the prerequisite `{text: 1st level only, when: (lte $.level 1)}`.

---

## 8. Heritages and Versatile Heritages

- **Ancestry Heritage**: `src/{pub}/ancestry/{ancestry}/heritages/{slug}.yml`
- **Versatile Heritage**: `src/{pub}/versatile-heritage/{slug}.yml`
- **Schema**: [`schemas/character-heritage.schema.json`](../../schemas/character-heritage.schema.json)

```yaml
name: seer elf
ancestry: elf
rarity: common
description: |
  You possess an instinctive grasp of magical energies...
```

A heritage that gives hit points in place of its ancestry's writes `hitPoints:` (`hitPoints: 10`).

From format 8 a heritage can state its `traits`. They describe the record, and a trait that the character gets is still a rule.

A book can hold a heritage for an ancestry of another book: it puts the file in its own `ancestry/{ancestry}/heritages/` folder and names the ancestry's book under `requires`. Exactly one of the books it requires has the ancestry. Only heritages can be added this way, not ancestry features.

For versatile heritages, set `ancestry: versatile` and use inline rules to grant ancestry traits (`add-trait` with `as: ancestry`) and senses.

---

## 9. Archetypes

- **Archetype root**: `src/{pub}/archetype/{archetype}/{archetype}.yml`
- **Owned feats**: `src/{pub}/archetype/{archetype}/feats/{slug}.yml`
- **Schemas**: [`schemas/character-archetype.schema.json`](../../schemas/character-archetype.schema.json) and [`schemas/character-feat.schema.json`](../../schemas/character-feat.schema.json)

```yaml
name: bard
description: |
  You have studied the arts of performance and occult magic...
entryFeat: '@archetype.bard.feats.bard-dedication'
```

Archetypes are bundles whose owned feats live in `feats/`. `entryFeat` names the dedication feat, which is always one of the archetype's own.

`progression` states what the archetype changes in the rule that another dedication needs two more feats first:

<!-- docs-check: not a whole example — the `progression` block on its own -->
```yaml
progression:
  countsFeatsFrom: ['@archetype.marshal']            # this publication's Marshal
  dedicationLockExceptions: ['@archetype.duelist?source=paizo-pathfinder-player-core-2']
  dedicationIgnoresLockOf: ['@archetype.duelist?source=paizo-pathfinder-player-core-2']
```

- `countsFeatsFrom`: archetypes whose feats count as this one's, for that rule and for the archetype's feat count.
- `dedicationLockExceptions`: archetypes whose dedication can be taken before this one has its feats.
- `dedicationLockChoice`: a `$` choice the dedication asks, whose answer names one more such archetype (a pledge).
- `dedicationIgnoresLockOf`: from format 8. Archetypes that don't hold back this one's dedication before they have their feats. It is the exception of `dedicationLockExceptions` from the other side, for a text such as "you can take this dedication even if you haven't gained three feats from the Snarecrafter archetype". The archetype whose text gives the exception states it, so a publication names only the ones it requires.

Two publications can each have an archetype of one name. A reference means the one it names. `$.archetype.bard.feat-count` counts by name, over every publication's, except in a feat of an archetype of that name: there it counts that feat's own archetype.

---

## 10. Items and Equipment

- **Path**: `src/{pub}/item/{slug}.yml`
- **Schema**: [`schemas/character-item.schema.json`](../../schemas/character-item.schema.json)

```yaml
name: longsword
level: 0
rarity: common
type: weapon
traits:
  - versatile-p
physical:
  bulk: "1"
  price: 1 gp
  usage: held-in-one-hand
details:
  weapon:
    category: martial
    group: sword
    damage: 1d8 slashing
description: |
  A longsword is a versatile blade with a single- or double-edged blade...
```

Equipment uses a single canonical `item/` family. `type` designates `equipment`, `weapon`, `armor`, `shield`, `consumable`, `container`, `treasure`, or `kit`.

- **`details`** has one block, the one named by the item's `type`. An `equipment` item has one only when it is a rune or a precious material. A `treasure` or `kit` item leaves `details` out when the block would be empty.
- **`physical.quantity`** is how many the price buys, when that isn't 1. **`physical.size`** is `tiny`, `small`, `large`, `huge` or `gargantuan`, when the item isn't `medium`.
- **`physical.hardness`** and **`physical.hitPoints`** are for an item that isn't a shield. Leave them out when the book gives none; a zero is refused. A shield states them in `details.shield`.
- **`physical.usage`** is a term of the core module's `item-usage` vocabulary: `held-in-two-hands`, `worn-cloak`, `etched-onto-weapon`. Its terms leave out articles. A book adds one in its `publication.yml`: `vocabularies: {item-usage: {extends: core/item-usage, terms: [worn-epaulets]}}`. A usage that is `worn` or starts with `worn-` is worn, and one that starts with `held-` is held: an app offers to equip an item by that start, so a new term keeps it. An item with `rules` and another usage, `other` for a toolkit or a contract, is also equipped to use it.
- **`details.weapon`**: `category` is `unarmed`, `simple`, `martial` or `advanced`; `group` is a term of `weapon-group`; `damage` is an amount and a term of `damage-type` (`1d8 slashing`); `reload` is a number as text, left out for a weapon that doesn't reload.
- **`details.armor.category`** is `unarmored`, `light`, `medium`, `heavy`, `light-barding` or `heavy-barding`; `group` is a term of `armor-group` (`plate`).
- **`details.consumable`**: `uses` is how many uses one item has: 1 for a potion, 7 for a week of rations. Ammunition is a consumable of the category `ammunition`: `uses` is 1 for an arrow, and the number of shots for a magazine.
- **`base`**, on a weapon, armor or shield, is the name of the item it is built on, as that record's `name` spells it: `base: longsword`. It is a name and not a reference, so a book can name an item of a book it doesn't require. Leave it out on an item that is itself a base. The base is an item of the same `type` that has no `base`, and a weapon's base states the fact `base-weapon: true`. The archive check refuses any other name; when it checks a book alone, a name it can't find is a warning.
- **`specific: true`** marks a specific weapon, armor or shield. It keeps the property runes the book gives it, and takes no others.
- **`runes`** are the runes built into the item. A weapon has `potency` and `striking` (1 to 4), armor `potency` and `resilient` (1 to 4), and a shield `reinforcing` (1 to 6). `property` lists the property runes of a weapon or armor by reference: `property: ['@item.ghost-touch?source=paizo-pathfinder-gm-core']`. Leave out a rune the item doesn't have. The `hardness` and `hitPoints` of a shield with `reinforcing` are the ones it has without the rune, and the rune adds its own: a steel shield with a lesser rune states 5 and 20, and has 8 and 72. A stronger rune etched later then starts from the right numbers.
- **`bonus`**, **`splash`** and **`persistent`** (weapons) are the item bonus to attack rolls, the splash damage, and the persistent damage in the form of `damage` (`3d6 acid`, `1 bleed`).
- **`details.equipment.rune`** says what a loose rune is, and every item whose usage starts with `etched-onto-` has one. `onto` is `weapon`, `armor` or `shield`. A fundamental rune adds its one rank: `rune: {onto: weapon, striking: 1}`. A reinforcing rune also says what it adds and the most the shield can then have: `hardness: {add: 3, most: 8}` and `hitPoints: {add: 44, most: 64}`. A property rune has only `onto`. A stronger version of a property rune names the plain one beside its rune, `details: {equipment: {base: flaming, rune: {onto: weapon}}}`: only the version with the highest `level` applies, and etching it replaces a weaker one. The base has no `base`, a lower `level` and the same `onto`. Leave `base` out when the book lets an item have both, as for the energy-resistant runes. What a rune does is in its `rules`: a weapon rune's reach only the Strikes of the weapon it is on, and an armor or shield rune's reach the whole character, while the item is equipped and, if it must be, invested.
- **`spell`**, at the top of a `consumable`, `equipment` or `weapon` record, is the spell the item holds, from format 8. `rank` (1 to 10) is the rank it is cast at, and `record` the spell the item is sold with: `spell: {rank: 5, record: '@spell.fireball'}`. Without a `record`, the player puts a spell of that rank in it. The spell has that rank or a lower one, and is no cantrip, focus spell or ritual. An item with the trait `scroll` has a `spell`, and the archive check refuses one without it. A wand is an `equipment` item, or a `weapon`, and has no `uses`: it casts its spell once a day. One whose spell the archive doesn't hold leaves `spell` out and says so in its `unsupportedReason`.
- **`material`**, in the block of a weapon, armor or shield, is the precious material the item is made of, from format 8: `material: {type: cold-iron, grade: standard}`. `type` is a term of the open `precious-material` vocabulary, to which a book adds its own in `publication.yml` (`precious-material: {extends: core/precious-material, terms: [siccatite]}`), and `grade` is `low`, `standard` or `high`.
- **`details.equipment.material`** is a material that is put on another item, and `onto` says which: `weapon`, `armor` or `shield`. On a shield it states the `hardness` and `hitPoints` that it gives, and `base` when it fits only one shield: `material: {onto: shield, base: buckler, type: silver, grade: low, hardness: 1, hitPoints: 4}`. On armor it can have `adjustments`, `strength` and `speedPenalty`, which are added to the armor's own numbers: a penalty is negative, so `speedPenalty: 5` makes it smaller. No result passes 0. An `equipment` block has a `rune` or a `material`, not both.
- **`apex`**, at the top of the record, is the attribute an apex item raises while it is invested: `apex: constitution`.

---

## 11. Domains

- **Path**: `src/{pub}/domain/{slug}.yml`
- **Schema**: [`schemas/character-domain.schema.json`](../../schemas/character-domain.schema.json)

```yaml
name: air
description: |
  You have power over the winds, skies, and air.
facts:
  advanced-domain-spell: '@spell.updraft'
  domain-spell: '@spell.air-cushion'
```

From format 6 a domain's two spells are facts of the record, written under `facts:` in name order, and the publication that holds the domains declares them once for the collection: `- {collection: '@domain', name: domain-spell, type: '@spell'}` and the same for `advanced-domain-spell`, under `facts:` in its `publication.yml`. A rule reads the chosen domain's fact (`$.cleric.domains.domain-spell`). See [Facts](filters.md#facts-from-format-6).

---

## 12. Companions

- **Path**: `src/{pub}/companion/{slug}.yml`
- **Schema**: [`schemas/character-companion.schema.json`](../../schemas/character-companion.schema.json)

Describes a companion that has its own statistics: the creatures a character can choose, and the stages they grow through. Shortened:

```yaml
name: cat
traits:
- animal
- minion
- animal-companion
description: |
  Your companion is a big cat, such as a leopard or tiger.
mechanicsScope: builder
rules:
- key: hit-points
  effect: core/add-hit-points@2
  inputs:
    amount: 4
- key: dexterity
  effect: core/add-to-list
  inputs:
    list: $.attributes.changes
    value:
      entry:
        attribute: {type: core/attribute, value: dexterity}
        amount: {type: core/int, value: 3}
- key: speed
  effect: core/add-speed@2
  inputs:
    movement: land
    speed: 35
```

From format 8 a companion can state `foundryID`, `rarity`, `traits`, `rules`, `mechanicsScope`, `unsupportedReason` and `unsupportedCategory`, as other records do. `foundryID` is left out for a record written by hand.

`traits` tells two kinds of companion record apart. One with `traits` is a creature. One without is a stage, such as Mature, that changes a creature. The record's rules are the companion's, and a character's record gives it with `companion`: see [A Companion's Rules](rules-and-inputs.md#a-companions-rules).

A creature starts with nothing, so its records state everything it has:

- **Attribute modifiers** go on `$.attributes.changes`, one entry for each that isn't 0. A stage adds its increases there.
- **Size** goes on `$.size.changes`: `size` in a creature, `{step, max}` in a stage that makes it grow. A creature with a choice of
  sizes asks for it.
- **Attacks** go on `$.strikes.unarmed`. A stage changes them on `$.strikes.changes`: `dice: 2` is "from one die to two dice".
- **Hit Points, Speeds, senses, ranks and actions** have the same effects as a character's.
- **What all of them share** is a stage of its own (Young), given beside the creature.

Player Core's companions are in [`companion/`](../../src/paizo-pathfinder-player-core/companion). The druid's and the ranger's feats
advance one companion, so the question for its animal is one, `$.animal-companion.type`. A companion's own questions, such as its size or its
kind, are under `$.companion`.

---

## 13. Features

- **Class Feature**: `src/{pub}/class/{class}/features/{slug}.yml`
- **Ancestry Feature**: `src/{pub}/ancestry/{ancestry}/features/{slug}.yml`
- **Schema**: [`schemas/character-feature.schema.json`](../../schemas/character-feature.schema.json)

Features represent innate, progressing, or granted abilities belonging to an ancestry, class, or custom class group.

From format 8 a feature can state its `rarity`, which is left out when common.

A feature lists the spells it grants under `grantedSpells`, and a wizard school its spells by rank under `curriculum`. Both name spells by reference:

<!-- docs-check: not a whole example — the two fields on their own -->
```yaml
grantedSpells:
- spell: '@spell.force-bolt'
  grant: focus
curriculum:
- rank: 0
  spells: ['@spell.shield', '@spell.telekinetic-projectile']
```

## Rules

- **Path**: `src/{pub}/rule/{slug}.yml`
- **Schema**: [`schemas/character-rule.schema.json`](../../schemas/character-rule.schema.json)

```yaml
name: cover
description: Cover is the protection a creature gets from an obstacle...
```

- A rule is reference text for a general rule (cover, flanking, degrees of success). It has no mechanics.
- Descriptions link to a rule as `omen://rule/cover`.
- Rule records are hand-authored from the book's rules text; a refresh doesn't generate or change them.

