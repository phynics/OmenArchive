# Rules and Effect Inputs

This document details the structure of `rules:` blocks, effect invocations, bare vs. explicit inputs, and player choices in OmenArchive.

## Overview

The `rules:` array is used on feats, features, ancestries, heritages, backgrounds, items, and companions to modify character game state or prompt player selections.

- **Classes**: Classes never define inline `rules:`. All class mechanics reside in dedicated feature files under `features/` or the class's option list directories.
- **Ancestries, Heritages, Backgrounds**: Apply inline rules at 1st level.
- **Feats and Features**: Apply rules at the feat's level or when configured by `level:`.
- **Omission**: Omit the `rules:` key entirely when a record has no mechanical effects. Do not commit empty arrays (`rules: []`), here or anywhere in a record: the archive check rejects an empty array, and the reader puts back the empty lists the stored form needs.

## Rule Structure

A rule contains the following fields in order:

```yaml
rules:
  - key: add-trait-undead
    effect: core/add-trait
    level: 3                 # Omitted when 1
    prerequisites:
      - hasTrait: holy
    inputs:
      trait: undead
```

- **`key`**: Unique kebab-case string within the record. A rule's identity UUID is deterministically derived from its enclosing record path and key: `uuid5("<record-path>#rule/<key>")`. Renaming a key constitutes creating a new rule. A key says what the rule gives, noun first (`cold-resistance`, `arcana-trained`, `martial-weapons-legendary`, `gale-blast-known-spell`); a subject that comes from a choice is `chosen-…` (`chosen-skill-trained`). Rules with one name in a record are told apart by the choice they depend on, then by level, then by a numeric suffix. Do not write a counter key (`generated-3`, `annotation-2`, `add-feat-1`): the writer replaces one with a name, and the archive check warns on one.
- **`companion`**: Optional, from format 8. The companion whose rule it is. See [A companion's rules](#a-companions-rules).
- **`asked`**: Optional, from format 8. `on-gain` judges the prerequisites once. See [Conditions judged once](#conditions-judged-once).
- **`effect`**: `<module-alias>/<effect-name>`, optionally with `@<revision>` if different from 1 (e.g. `core/add-feat@3`). Module aliases are declared in `publication.yml`.
- **`level`**: The level at which the rule takes effect (defaults to 1 if omitted).
- **`forEach`**: Optional, from format 6. The `$` path of a declared list: the rule runs once for each item of it. See [Rules for each item](character-lists.md#rules-for-each-item).
- **`prerequisites`**: Optional list of typed prerequisite conditions. They say `not` only in a rule with `asked: on-gain`.
- **`inputs`**: Map of input parameter names to their values as declared by the effect's descriptor.

## A Companion's Rules

A rule in a character's record is the character's. With `companion` it is a companion's:

<!-- docs-check: not a whole example — two rules on their own -->
```yaml
- key: wolf
  companion: animal-companion            # the companion in one slot
  effect: core/add-feature@2
  inputs: {feature: '@companion.wolf'}
- key: mature
  companion: {trait: animal-companion}   # every companion whose creature has the trait
  effect: core/add-feature@2
  inputs: {feature: '@companion.mature'}
```

- **A slot** is a kebab-case word that the data chooses. Each source of a companion has its own, because a character can
  have several: `animal-companion`, `cavalier-mount`, `eidolon`. A rule for a slot waits until the slot has a creature. Each copy of a
  repeatable record that gives a creature has a slot of its own, with the same word (Additional Companion). The copies of a record that
  gives only stages share the slot.
- **A creature or a stage.** A `companion` record with `traits` is a creature, and `core/add-feature` puts it in a slot. A
  record without `traits` is a stage, such as Mature, and joins a slot that has a creature.
- **Everything in the rule means the companion**: its level, ranks, lists, answers, `prerequisites` and expressions. The
  master's values are read under `$.master`, followed by the path the master itself reads: `$.master.level`,
  `{choice: $.master.summoner.tradition-skill}`. `has` asks only the companion. A companion never changes its master.
  The answer to a question of the character's own record is the master's too: `{choice: $.master.animal-companion.type}`.
- **In a `companion` record** every rule is that companion's, without the key.
- **On a question**, the answer is the companion's, and so is what its cases give. In a character's question, the effect of
  a case can name its own `companion`. A question that each companion answers once, whichever records ask it, is named under `$.companion`:
  three classes' feats ask `$.companion.kind`, nimble or savage. Any other name is one record's: each copy of the record asks each companion it
  reaches.
- **Refused:** a slot that no rule of the book, or of a book it requires, puts a creature in; a trait that no creature has;
  a companion record given without `companion`; a creature given to `{trait: …}`, or the answer to a question that offers one; `companion` in a companion record, and in
  a case of a question that has it; `$.master` in the character's rule; a companion's rule that
  reads a question only the character asks, without `$.master`; a question named, or a list written, under `$.master`.

## Conditions Judged Once

The prerequisites of a rule are judged at each level, so a feat taken at level 6 can change what a level 2 rule gives.
`asked: on-gain` judges them once, at the later of the level the record was gained and the rule's `level`:

<!-- docs-check: not a whole example — one rule on its own -->
```yaml
- key: enhanced-familiar-feat
  asked: on-gain
  prerequisites:
  - hasChoice: {name: $.companions.kinds, contains: familiar}
  effect: core/add-feat@3
  inputs: {feat: '@feat.enhanced-familiar'}
```

Everything the character has at that level without the record counts: the levels below, the player's other picks, and
what other records give at the same level, in any order. What the record itself gives at that level doesn't count, also
through a feat it grants. So a background that gives a sense can ask `hasSense` for the same sense.

Two records gained at the same level can ask about each other's gifts. Each is judged with the other in place, so both
conditions can hold. When both can't hold, as with two records that each train a skill `not` yet trained, one record
counts as gained first. Which one follows from the records' IDs, not from the order of the picks.

Such a rule can say `not`, because nothing gained later changes the answer. `not` never holds an `unsupported`. On a
question, the condition decides whether the question is asked at all. The key needs `prerequisites`. It is refused with
`forEach`, with a daily question, on the effect of a case, and with a prerequisite that reads a question of the same record.

## Derived Identity Inputs

Inputs that uniquely identify the rule itself (such as `selectionId`, `grantId`, or `uuid`) are tagged with `identity: rule` in the mechanics descriptor and are **omitted from the authored YAML**. The engine derives them deterministically from the record path and rule key:
`uuid5("<record-path>#rule/<key>/<input-name>")`.
An effect inside a question's case derives them from the case and the effect too:
`uuid5("<record-path>#rule/<key>/case/<case-key>/effect/<effect-key>/<input-name>")`, where an effect
without a key counts by its place in the case, from 0. A value that a record writes is kept.

An input that names a spellcasting source is written `source` and takes the source's **key**, such as
`source: wizard-spellcasting` or `source: ranger-focus-spells`. The key is kebab-case after the source's
name (the `sourceName` of its `configure-source` rule, or the name of the feature that defines it), and
the publication declares it in `spellcastingSources` of `publication.yml`, where it is mapped to the
source's ID. The wire form calls the input `sourceId` and holds that ID; a literal source ID is not
written in a record. See [Spellcasting Tables and Sources](spellcasting.md#source-keys).

## Effect Verbs

An effect's name starts with a verb, and the verb says what the effect does to the character.

| Verb | Does | Examples |
|---|---|---|
| `add-` | contributes something to the character | `add-feat`, `add-modifier`, `add-speed`, `add-hit-points`, `add-to-list` |
| `set-` | overrides a value another rule or the record gave | (none today; a heritage's `hitPoints:` field replaced `set-ancestry-hit-points`) |
| `modify-` | changes another rule's grant | `modify-innate-sources` |
| `grant-` | gives a spell, slot or focus spell to a spellcasting source; used only in spellcasting | `grant-spell`, `grant-slot`, `grant-focus-spell` |

Other verbs name a specific act (`configure-source`, `declare-list`, `increase-spell-proficiency`,
`mark-signature-spell`, `allow-known-spells`). A new effect takes `add-`, `set-` or `modify-`, and `grant-` only in
spellcasting.

## Input Values

The mechanics descriptor gives every input a value type, and the reader parses the authored value
through that type. An input is written as the plainest value of its type; none of the wire form's
`payload`, `revision`, `typeID` or `kind` wrappers appear.

```yaml
inputs:
  rank: expert
  skill: arcana                             # a skill: a word
  rankPolicy: {fixed: 4}                    # a kind with one datum: {kind: datum}
  castFrequency: focus
  maximum: (max 1 (divide $.level 2))       # a sheet value: a bare expression
  itemLevel: $.item.level                   #   or a bare $ path
```

The operators, reads and rounding of sheet expressions are in [Sheet Expressions](expressions.md).

### Typed values

- **Sheet values.** An input whose type is a sheet value (`maximum`, `itemLevel`, a resistance's `value`) takes a
  bare expression, which starts with `(` and ends with `)`, or a bare `$` path. Numbers are written
  as numbers.
- **One effect per concept.** `add-feature {feature}` grants a feature or a heritage by reference (or
  by a choice); `add-trait {trait, as?: ancestry}` grants a trait; `add-speed@2 {movement, speed | bonus, when?}` sets a
  movement type (`land`, `climb`, `swim`, `fly`, `burrow`) or adds a `bonus` to one
  the character has (a bonus to a Speed it lacks does nothing), and its `speed` is a sheet
  value, so a Speed equal to your land Speed is `speed: $.speed.land`; `add-sense@3 {sense, acuity?, range?, when?}`
  grants a sense; `add-resistance@4 {type, value, exceptions?, when?, requires?}` grants a resistance (`type` is a
  `damage-type` term, `all-damage` and `critical-hits` included; `requires` is a condition the sheet reads, such as the
  [worn armor](expressions.md#worn-armor-and-the-held-shield)); `add-defense {defense, type, value?, when?}` grants a weakness (with its `value`), an
  immunity, or `healing` by an energy other than vitality (`type: void`, void healing).
- **Situations.** `when` on a sense, a resistance, a defense or a Speed other than land is the situation as the
  player reads it (`when: while raging`). The sheet shows the entry with it and toggles nothing.
- **Conditions are phrases.** Every `when` finishes the sentence of its rule, so it opens with "to", "against", "with",
  "using", "while", "when", "for" or "in" (`when: to Demoralize a target of your level or lower`), and joins its parts
  into one phrase with no semicolon. A bonus for the use of the record itself has the record's name (`when: Nimble Dodge`).
- **Weapons and armor.** `add-weapon-proficiency@4 {weapons, rank | familiar | countsAs, maxRank?}` and `add-armor-proficiency {armor, rank}` take a
  filter, a record or a choice, and no other kind of value. A filter names what it narrows to and leaves out what it
  doesn't: `weapons: {category: martial}`, `{group: sword}`, `{category: advanced, group: sword}`,
  `armor: {category: heavy}` (categories `unarmed`, `simple`, `martial`, `advanced`, and `any-non-advanced` for weapons;
  `unarmored`, `light`, `medium`, `heavy` for armor). A record is `weapons: '@item.club'`. A choice reads the answer
  to a question, and the answer is a weapon group, a weapon, or an armor category; a weapon group answer takes the
  optional `category: any-non-advanced` to leave out advanced weapons. The archive check refuses any other value type.
  A weapon filter also takes `trait` (a trait on the weapon), `usage` (an `item-usage` word), `range` (`melee`, a weapon
  with no range, or `ranged`) and `familiar: true` (only weapons the character has familiarity with). A weapon matches
  when every part does; alternatives are separate rules. A rule for one weapon also covers the items whose `base` it is,
  and a rule for such an item doesn't cover the base.
- **What a weapon rule gives.** One of three. `rank` is a rank. `familiar: true` is familiarity: for proficiency, martial
  weapons count as simple and advanced weapons as martial. `countsAs: unarmed` gives the weapons the rank of that
  category, and `maxRank` caps it. The last two store no rank: the sheet reads the counted category's rank at each level,
  and a weapon keeps its own rank where that is better. A weapon name that no weapon has is an error, and a trait or usage
  that no weapon has is a warning.
- **Modifiers and notes.** `add-modifier@2 {target, amount, type, when?, requires?}` gives a typed bonus or penalty to
  rolls (`type: circumstance`), and `add-note {target, text, when?, requires?}` adds a note. The record's own name labels
  them; there is no `source` or `slug`. Revision 2: `amount` is a number or an expression. A bonus that depends on the
  character, such as +1 and +2 for a master, is `(add 1 (gte $.skills.crafting.rank master))`. A roll target is a word
  (`athletics`, `saving-throws`), a list of words (`[fortitude, reflex]`), or a `{description: […]}` of the targets the
  descriptor lists; an element outside them is an error that names the field and the accepted ones. The words are
  `saving-throws`, `skills`, `attack-rolls`, `perception`, `fortitude`, `reflex`, `will`, `speed` (the land Speed), `burrow-speed`,
  `climb-speed`, `fly-speed`, `swim-speed`, `armor-class`,
  `initiative` (initiative is a Perception check, so a `perception` modifier reaches it too; an `initiative` one reaches
  only initiative), a skill, and the two damage targets: `strike-damage` (every Strike's damage) and `melee-strike-damage` (a melee Strike's; a thrown weapon's
  ranged Strike is not melee). A modifier whose every target is Strike damage is worked out for each Strike, and its
  `amount` and `requires` may read that Strike (`$.strike.rank`, `$.strike.melee`, `$.strike.traits`; see
  [Sheet Expressions](expressions.md#reads)). Damage is not a check: no other target reaches it. A Speed isn't one
  either, and a modifier of a Speed the creature lacks does nothing. Write a typed Speed bonus with `add-modifier`, so that it
  stacks by type; `add-speed`'s `bonus` always adds. The two
  optional inputs differ: `when` is **text the player judges** (`when: the target is physically menaced`), so the modifier
  shows with a toggle that starts off; `requires` is **a condition the sheet reads** (`requires: (gte
  $.skills.diplomacy.rank master)`), so the modifier appears only while it holds, with no toggle of its own. A bonus that
  grows when a condition holds is one modifier whose `amount` adds the condition to the flat bonus; the highest bonus of a
  type applies.
- **Vocabulary terms.** A weapon group, damage type, terrain, crafting specialty or roll target is a term of a vocabulary
  the mechanics descriptor declares (its `vocabularies`), and a book adds terms in its `publication.yml`. The check accepts
  a term from the descriptor or from any publication of the archive, and names the term it does not know. A resistance's
  `type` is a `damage-type` term. Four inputs take a word from a closed list: `add-speed`'s `movement` (`land`, `climb`,
  `swim`, `fly`, `burrow`), `add-modifier`'s `type` (`item`, `status`, `circumstance`, `untyped`), `add-resource-pool`'s
  `refresh` (`daily`, `manual`), `add-trait`'s `as` (`ancestry`) and `add-skill-increase`'s `until`
  (`daily-preparations`). See [Archive Format and Repository
  Layout](format-and-layout.md#publication-manifests).
- **Resource pools.** `add-resource-pool {name, maximum, itemLevel?, refresh?, craftable?}` declares a count the player
  spends and refills at the table. `maximum` and `itemLevel` are sheet values (`maximum: (add 2 $.attributes.int)`).
  `refresh: daily` marks a pool that refills with the character's daily preparations; the default, `manual`, refills when
  the player says so. `craftable` is a filter (`{any: [{trait: oil}, {trait: potion}]}`) for the items a use can make.
  `$.spellcasting.proficiency` reads the character's one spell attack and spell DC rank, which an expression compares with a
  rank word: Cauldron's maximum is `(add 1 (gte $.spellcasting.proficiency master) (gte $.spellcasting.proficiency legendary))`.
  Rules with one pool `name` make one pool, and the later rule replaces the first. When several records add to a pool, each
  adds names to a list and the rule in each counts them, as the records that give versatile vials do with `$.alchemy.vials`.
- **What a character has a kind of.** A record that gives a familiar adds `familiar` to the list `$.companions.kinds`, and a
  condition reads it: `hasChoice: {name: $.companions.kinds, contains: familiar}`. A list projection such as
  `$.strikes.unarmed[].name` also takes `contains`.
- **A heritage's hit points are a field.** A heritage that gives hit points in place of its ancestry's writes
  `hitPoints: 10`; the effect that set them is gone.
- **Hit points are one effect.** `add-hit-points {amount}` takes a number or an expression, worked out for the level
  shown: `amount: 4`, `amount: $.level` (a bonus for each level), `amount: (multiply 3 $.archetype.fighter.feat-count)` (a bonus
  for each feat from an archetype).
- **Prerequisites name a record by `has`.** `has: '@feat.aggressive-block'` is met when the character has that
  record: a feat, a class feature, a heritage, an action or an identity record. It is also met by a spell any of the
  character's spellcasting sources holds, however the spell got there (a chosen focus spell, a repertoire or spellbook
  pick, a granted spell, or a spell added to a prepared caster's list): `has: '@spell.lay-on-hands'`. To ask specifically
  for a spell known in a spontaneous repertoire, use `hasChoice` with `$.spellcasting.repertoire.spells` and `contains`.
  A name never stands for a record (`hasFeatWithName` and its kin
  are gone). A `has` on an item, a condition or any other record a character never has is an error; a companion's own
  rules may ask for a companion record, the stages it has reached (`has: '@companion.nimble'`). A sense is not a
  record: `hasSense: darkvision` is met by a character with that sense from any source.
- **A feat's prerequisite can say `not`.** `not: {hasClassWithName: rogue}` is met by a character of any other class,
  whichever book the class is in. `not` holds one condition, which can be an `allOf` or an `anyOf`, and it can stand
  inside either. A condition that can't be worked out yet stays unchecked under `not`: a class exclusion is unchecked
  until the character has a class. Only the prerequisites of a feat take it, and those of a rule [judged once](#conditions-judged-once). Any other rule's don't, because a
  later rule could add what the condition says is missing, and `not` never holds an `unsupported`, at any depth.
  `hasClassWithName` takes a name, not a reference; the archive check warns when no class in the archive has it.
- **Record inputs** are named by their role, not their type: `feat:`, `feature:`, `heritage:`, `spell:`, `item:`,
  `action:` (never `featId`), each taking an `@` reference.
- **A skill for the day.** `add-skill-increase {rank, until: daily-preparations, after?}` leaves `skill` out: the player
  chooses it on the character sheet, among the skills whose own rank is one below `rank`, and it has the rank until the
  next daily preparations. The character's own rank doesn't change, so no prerequisite or skill increase counts it.
  `after: '@feat.ancestral-longevity'` names a feat whose own daily skill must be chosen first. A rule writes `skill` or
  `until`, never both.
- **Granted items.** `add-item {item, quantity, entryId?}` gives the character an item. Leave `entryId` out: the granted
  entry is identified by its source, its rule and its item. Where a record writes one, keep it, because a player's
  changes to the granted item are saved under it.
- **Ranks.** A proficiency rank is a word (`untrained`, `trained`, `expert`, `master` or `legendary`) under one input
  name, `rank`, on every effect that takes one: `rank: expert`. `add-skill-increase {skill, rank}` raises the skill to
  `rank`. A number is not a rank, and `rank` means only a proficiency rank, and an expression compares a rank read with a rank word (see [Sheet Expressions](expressions.md#ranks)): a spell's rank keeps the names
  `spellRank` and `rankPolicy`.
- **Attributes** are spelled out: `attribute: wisdom`, `keyAttribute: strength`, `cases: [strength, dexterity]` in an
  attribute choice, and `hasAttributeModifier: {attribute: strength, modifier: 2}` in a prerequisite. The decoded wire
  form (`omen-archive wire`) keeps the abbreviations (`wis`), because the answer to an attribute question in a saved
  character holds one.
- **A spell's rank that rises** is an expression in place of the kind: `rankPolicy: (add 5 (gte $.level 17))`.
- **Kinds without data** are a word: `skill: arcana`, `rankPolicy: cantrip`, `castFrequency: atWill`.
- **Kinds with one datum** are a one-key map from the kind to the datum: `{lore: Boneyard Lore}`,
  `{fixed: 4}` (the rank), `{perDay: 1}` (the uses), `{rank: 1}` and `{upTo: 3}` (what a spell pick takes;
  a cantrip pick is the word `cantrip`). A list of such values is a list of these
  (`[arcana, {lore: Y}]`). A type with more than one datum (a weapon or armor designation) keeps
  its `{kind: filter, weaponGroup: …}` form.
- **Filters.** An input that takes a resource filter is written like the filters under `choice:`
  (`{all: [{type: feat}, {trait: gnome}]}`); the wire's `{kind: intersection, values: […]}` wrapper is
  only read.
- **Grant settings.** The `with:` input of `core/add-feat@3` maps a `$` path to a setting. A setting
  is the value it grants: a bare value is a **skill** (`$.feats.assurance.skill: athletics`), and a value of
  any other type is spelled with its type (`{type: core/terrain, value: underground}`, the same
  spelling `type:` has anywhere). The two other settings are `{from: [arcana, nature]}`, which
  leaves only those options of the question, and `{choice: $.feats.gnome-obsession.lore}`, which reads a
  choice. An option that the question locks stays locked under `from`. A value set outright is given even
  when the question locks it.

### Left-out inputs

An input that holds its default is left out, and the reader puts it back. The defaults are
`selfScaling: false` (every proficiency effect) and `exceptions: ''` (`add-resistance`). An optional input has no default: it is
absent when the rule doesn't use it (`add-sense`'s `acuity` and `range`, `add-speed`'s `speed` and `bonus`,
`add-trait`'s `as`).

### Explicit forms and escapes

- `{ choice: $.cleric.divine-font }`: reads the chosen answer from a named character choice.
- `{ choiceList: $.deity.spells }`: reads a list of answers from a multi-select choice.
- `$.cleric.domains.domain-spell`: reads a field of the record a choice holds (here a domain), not the record itself.
  The last segment is the field and the path before it names the choice: `$.cleric.advanced-domains.advanced-domain-spell`
  reads the field of `$.cleric.advanced-domains`. A bare `$` path on an input that isn't a sheet value is a field read
  exactly when its last segment is the name of a fact a publication or module declares under `facts:` (`domain-spell`,
  `advanced-bloodline-spell` and the others). Any other bare `$` path on such an input is an error, and a choice is never
  named after a declared fact. The choice holds one answer, and the field's value must match the input's value type. The
  rule waits until the choice is answered; a record without that field applies nothing and reports it. On the wire the
  source is `{kind: choiceField, name: $.cleric.domains, field: domain-spell}`.
- `{ choice: $.sorcerer.bloodline, field: bloodline-tradition, ifStated: true }`: the same read, for a field that not
  every record states. The rule applies nothing, and reports nothing, when the record doesn't state it. The field is one
  that a publication declares, as for the bare path, and `field` with `choice` is refused without `ifStated`. On the wire
  the source has `ifStated: true`. Add a rule of its own for each record that decides the value in another way.
- `{ literal: ... }`: only an escape, for a payload that is itself a map whose keys are all `type` or a
  source key. A map that merely has a `type` key (`numeric: {amount: 1, type: item}`) is written bare.
- `{ type: core/skill, … }`: names the input's value type where it isn't the one the descriptor declares.

- `{ entry: { rank: { type: core/int, value: 1 } } }`: one entry of an entry list, each field a value with its type. From
  format 8 a field can read an answer: `{choice: $.path}`, or `{choiceList: $.path}` for a field that holds a list. A read
  has no `type`, because the list's declaration has it. The rule waits until every answer is there.

An input that names a character list (`declare-list` and `add-to-list`'s `list`) is written as its plain `$` path:
`list: $.feats.assurance.skills`. It needs no backslash, and `[]` is refused there. An item added to a list is
`{ choice: $.path }` or a value with its type (`{ type: core/skill, literal: athletics }`), which the list's
declaration then checks.

An input whose type is **text** (`string`) takes a `$` path or an
expression as plain text, so a string that begins with `$`, `@`, `(` or `[[` is escaped with a
leading backslash (`\$.druid.orders`). No other type needs the backslash.

## Player Choices (`choice:`)

A choice rule prompts the player for a decision. It uses `choice:` instead of `effect:` and `inputs:`:

```yaml
rules:
  - key: choice-cleric-doctrine
    choice:
      name: $.cleric.doctrine
      label: Doctrine
      type: core/feature-id
      records: { filter: { pathPrefix: '@class.cleric.doctrines' } }
```

### Choice Properties

- **`name`**: A `$.` path naming the shared question across the character.
- **`label`**: Human-readable prompt shown in character builders.
- **`type`**: Registered type of the answers (e.g. `core/skill`, `spellcasting/spell-id`), always on the choice. A choice whose cases carry no value has no type.
- **Options**: Defined using one of:
  - `cases`: A list of the values: `cases: [strength, dexterity]`. The case's key is the value's text. A case with a label, a different key or `effects:` is a map (`{ key: …, label: …, value: …, effects: […] }`), and then the list is maps.
  - `records`: A query object `{ filter: { ... } }` dynamically populated from the archive, with the answers' `type:` on the choice. `records: { filter: …, from: $.deity.domains }` limits the options to the values selected in another choice.
  - `freeText: true`: Accepts arbitrary text typed by the player (e.g. edicts/anathema), of the choice's `type`. `freeTextKind: lore` on a `core/skill` question asks for a Lore: the text becomes a Lore skill, lowercased, trimmed and without a trailing "Lore" ("Sailing Lore", "sailing" and "Sailing" are one skill).
- **`multiple`**: Specifies multi-selection: `multiple: { min: 1, max: 3 }`.
- **`optionsFrom`**: The same limit on a choice with `cases`: `optionsFrom: $.feats.armor-proficiency.armor-options`. The rules offer nothing else: what the list leaves out isn't shown, and one option left answers the question. On a `records` choice it is written `records: { from: … }`; `optionsFrom` beside `records` is refused.
- **`allowedFrom`** and **`lockedReason`**: Always together: the list of the options the character may pick now, and why the others can't be picked. The question lists every option and locks those that aren't on the list, with the reason. The player answers it even when one option is left. The [Divine Font](../../src/paizo-pathfinder-player-core/class/cleric/features/divine-font.yml) question lists both fonts and locks the one the deity doesn't allow. Beside `optionsFrom`, it locks only what that list offers ([Stylish Tricks](../../src/paizo-pathfinder-player-core-2/class/swashbuckler/features/stylish-tricks.yml)).
- **`distinct`**: Leaves out the value of one or more `$` paths: another choice or a built-in. One path is bare, `distinct: $.ancestry.name`; several are a list, `distinct: [$.bard.muse, $.feats.other]`. It is one-way: the choice it names keeps its own options. An unanswered path leaves out nothing. `{list: $.path}` leaves out the items on a [character list](character-lists.md), and `distinct: false` lets the answer repeat: an item on the `addTo` list, or what an earlier copy of a repeatable record answered ([Additional Companion](../../src/paizo-pathfinder-player-core-2/archetype/beastmaster/feats/additional-companion.yml) can bring a second wolf).
- **`addTo`**: Names the character list the answer goes to (`addTo: $.feats.assurance.skills`). The reader expands it into an `add-to-list` rule keyed `<question key>-add` and a `distinct` over the same list; the wire form carries only those rules. See [Character lists](character-lists.md#addto-on-a-question).
- **`optional: true`**: Marks the choice as optional, excluding it from blocking open-question counts. An optional `records` question that no record of the character's books fits isn't asked, so a class can ask about a list that is still empty.
- **`until: daily-preparations`**: The answer holds for a day. See [Daily questions](#daily-questions).

The reader refuses the older spellings: `records: { filter: …, type: … }`, `freeText: core/string` (a type in place of `true`), and `optionsFrom` beside `records`. Write `type:` on the choice, `freeText: true`, and `records: { filter: …, from: … }`. A field of every item of a list is not an input source either: read the list with `{ choiceList: $.list }`, or one item's field with a field read.

### Daily Questions

`until: daily-preparations`, from format 8, makes a question that the player answers in play and not while building the
character. The answer holds until the next daily preparations:

<!-- docs-check: not a whole example — one rule on its own -->
```yaml
- key: combat-flexibility
  choice:
    name: $.fighter.combat-flexibility
    until: daily-preparations
    label: Combat Flexibility Feat
    type: core/feat-id
    records: {filter: {all: [{type: feat}, {feat.type: class}, {trait: fighter}, {maxLevel: 8}]}}
```

A rule that reads the answer waits for it, and what it gives lasts as long as the answer. An expression in the filter that
reads `$.level` reads the character's current level, not the level at which it gained the record. The key goes with `optional`, `cases`, `records`, `distinct` and `addTo`.
Several picks a day are several questions. It is refused under a root that records share (`$.deity`, `$.qi`). A question
without `until` can't read a daily answer, or a list that a daily question adds to: its own answer would outlive what it
was chosen from.

For complete documentation on all registered effects, see the native DocC catalog in `docs/mechanics.docc/`.
