# Character Lists

A **list** is a declared, typed, derived set of items on a character: the skills it has Assurance in, the orders it counts as a member of, the ancestries whose feats it can take. Rules add items to a list and read it. A list is rebuilt at every level from the rules, so it holds nothing only the player can change, and it is never saved with the character.

A list is named by a plain `$` path (`$.feats.assurance.skills`). A **question** is a different thing: one decision of one copy of a record (`$.feats.assurance.skill`). A name is a question or a list, never both; the archive check rejects a name used both ways.

## Declaring a list

`core/declare-list@2` declares a list by its name, the type of item it holds and an optional label for display and localization.

```yaml
- key: assurance-list
  effect: core/declare-list@2
  inputs:
    list: $.feats.assurance.skills     # a list path: no \$ escape
    valueType: core/skill
    label: Assurance
```

`valueType` is one of:

| Spelling | An item is |
|---|---|
| `core/skill` | one registered value of that type |
| `{records: '@class.druid.orders'}` | any record under that collection, from any publication. A new book's records need no edit to the list, the records that add to it or the prerequisites that read it |
| `{entry: {rank: core/int, spell: {records: '@spell'}}}` | an entry of named fields (each a value type or `{records: …}`). An entry's identity is all its fields together |

Declaring the same list again with the same type changes nothing, so each copy of a repeatable record can declare it. A different type for the same name is an archive error. The archive check knows every declaration, so it types writers and readers statically.

A labeled list can appear under Reference in Play. Set `display` to `items` to show a populated list and its sources, `count` to show the total with source details even when the total is zero, or `hidden` to keep the list available to rules only. Omitting `display` uses `items`. An unlabeled or engine list stays out of Reference.

**Namespaces.** Only the feat `<feat>` declares names under `$.feats.<feat>`; any record may add to a list there or read it. The engine's built-in values under `$.feats.<feat>` (`class-dc`) stay reserved. Class and shared roots (`$.druid.*`, `$.deity.*`) are declared by the records that own them.

**Reading a list nobody has contributed to.** A list the archive declares but a character doesn't have reads as empty, so "has Assurance in Athletics" is false without Assurance. A name no record declares is an archive error.

**Engine lists.** A mechanics module declares lists for the engine in its descriptor (`lists`), such as `$.ancestry.feat-ancestries`. Rules add to and read them like any other; no record declares them.

A record that gives a dedication feat "even if you haven't taken enough feats from the earlier archetype" puts the feat on `$.archetype.early-dedications`, beside the rule that gives it. Without the item, the character is told that the earlier archetype needs more feats. The item applies to that feat only: the character still can't pick another dedication early.

<!-- docs-check: not a whole example — two rules on their own -->
```yaml
- key: chosen-feat
  effect: core/add-feat@3
  inputs:
    feat: {choice: $.feats.social-purview.feat}
- key: chosen-feat-comes-early
  effect: core/add-to-list
  inputs:
    list: $.archetype.early-dedications
    value: {choice: $.feats.social-purview.feat}
```

A list with the access `class-option-write` changes the class before it gives anything. Only an option of a class at 1st level (`class/{class}/{list}/{slug}.yml`) adds to it, with a rule that has no `level`, `prerequisites` or `forEach`; a check refuses any other. A class archetype uses these lists to take away what its class gives:

| List | An item is |
|------|------------|
| `$.class.withheld-features` | a feature of the class that the character doesn't get, at any level |
| `$.class.withheld-skills` | a starting skill that the class doesn't train |
| `$.class.withheld-armor` | a category of armor that the class gives no rank in, at 1st level or later |
| `$.class.additional-skills` | a number added to the class's additional skills, negative to take some away |

<!-- docs-check: not a whole example — two rules on their own -->
```yaml
- key: no-arcane-thesis
  effect: core/add-to-list
  inputs:
    list: $.class.withheld-features
    value: {type: core/feature-id, literal: '@class.wizard.features.arcane-thesis'}
- key: no-heavy-armor
  effect: core/add-to-list
  inputs:
    list: $.class.withheld-armor
    value: {type: core/armor-designation, literal: {kind: type, armorKind: heavy}}
```

A withheld feature's own rules don't run, and a prerequisite that names it isn't met.

## Adding to a list

`core/add-to-list` adds one item. `list` is a list path and `value` is one item: a question's answer, or a value written with its type.

```yaml
- key: add-assurance-skill
  effect: core/add-to-list
  inputs:
    list: $.feats.assurance.skills
    value: {choice: $.feats.assurance.skill}

- key: add-athletics
  effect: core/add-to-list
  inputs:
    list: $.feats.assurance.skills
    value: {type: core/skill, literal: athletics}

- key: add-spell
  effect: core/add-to-list
  inputs:
    list: $.feats.fixture.spells
    value:
      entry:
        rank: {type: core/int, value: 1}
        spell: {type: spellcasting/spell-id, value: '@spell.heal'}
```

From format 8 a field can also read an answer, `{choice: $.path}`, or `{choiceList: $.path}` for a field that holds a list.

A list is a **set**: the same value from two sources is one item with two origins. Each origin is the rule that added it and the record and copy that holds the rule, so a builder can show why an item is on a list. Removing one source keeps the item. Rules cannot read origins.

The archive check types the value against the list's declaration: a value type must match, an entry needs exactly the declared fields (a list of the engine can mark one optional, which an entry may leave out), and a record must be under the declared collection.

### Changing a Strike

An entry of the engine list `$.strikes.changes` changes Strikes that the character has. It says which with one target:

| Target | The change reaches |
|---|---|
| `attack: <name>` | every unarmed attack of that name, whichever record gives it; `fist` is the Fist |
| `from: <record>` | every unarmed attack that this record gives, also one that the answer to its question gives |
| `attack` and `from` | the attack of that name which this record gives |
| `weapon: <weapon record>` | that weapon and the versions of it |
| `weapons: <filter>` | every weapon and unarmed attack that the filter covers |

Two records can give an attack of one name, so a text about the attack of one record names it with `from`: "your jaws
unarmed attack from your ancestry". Leave `from` out when the text means every attack of the name.
`from` is a feat (`core/feat-id`), an ancestry or class feature or a class option (`core/feature-id`), a heritage
(`core/heritage-id`) or an item (`core/item-id`). It names the record that holds the rule which gives the attack. A record
can name itself. For the attacks of two records, write two entries.

<!-- docs-check: not a whole example — three rules on their own -->
```yaml
- key: sharper-jaws               # the ratfolk's jaws, and not the jaws of another record
  effect: core/add-to-list
  inputs:
    list: $.strikes.changes
    value:
      entry:
        attack: {type: core/string, value: jaws}
        from: {type: core/feature-id, value: '@ancestry.ratfolk.features.sharp-teeth'}
        damageDice: {type: core/string, value: 1d6}
- key: deadly-aspect              # the attack that the player chose for the other feat
  effect: core/add-to-list
  inputs:
    list: $.strikes.changes
    value:
      entry:
        from: {type: core/feat-id, value: '@feat.draconic-aspect'}
        addTraits: {type: core/trait-list, value: [deadly-d8]}
- key: every-unarmed-attack
  effect: core/add-to-list
  inputs:
    list: $.strikes.changes
    value:
      entry:
        weapons: {type: core/weapon-designation, value: {kind: filter, weaponKind: unarmed, weaponGroup: any}}
        dieStep: {type: core/int, value: 1}
```

The change is one or more of `damageDice` (the new die), `dieStep: 1`, `dice` (the number of damage dice, when the Strike has fewer), `addTraits`, `removeTraits` and `range` (in feet).
With `when`, the sheet shows one more Strike that has the change, with the situation beside it. The archive check refuses an
attack that no record gives, a `from` whose record gives no attack, and an attack that the record in `from` doesn't give.

### Changing an attribute modifier

An entry of the engine list `$.attributes.changes` adds `amount`, -10 to 10 and not 0, to one attribute modifier. Every rule that
adds an entry counts, also when two add the same one. It is for a companion, which has no boosts; a character's boosts and flaws are
fields of its records.

<!-- docs-check: not a whole example — a rule on its own -->
```yaml
- key: strength
  effect: core/add-to-list
  inputs:
    list: $.attributes.changes
    value:
      entry:
        attribute: {type: core/attribute, value: strength}
        amount: {type: core/int, value: 1}
```

### A companion's name

The engine list `$.companion.names` has the name that the player gives a companion. The sheet shows it in place of the creature's.

### How many companions follow

All of a character's companions are with it, unless the engine list `$.companions.active` sets a number. An entry says how many companions
with a trait can follow (`count`, 1 to 10); the others are away until the player calls them. The entry with the highest count is the one that
holds:

<!-- docs-check: not a whole example — one rule on its own -->
```yaml
- key: one-active
  effect: core/add-to-list
  inputs:
    list: $.companions.active
    value:
      entry:
        trait: {type: core/string, value: animal-companion}
        count: {type: core/int, value: 1}
```

[Beastmaster Dedication](../../src/paizo-pathfinder-player-core-2/archetype/beastmaster/feats/beastmaster-dedication.yml) lets one follow, and
[Lead the Pack](../../src/paizo-pathfinder-player-core-2/archetype/beastmaster/feats/lead-the-pack.yml) two. The list is the character's: a rule
that adds to it has no `companion`.

### Focus Points without a focus spell

Each focus spell is worth one Focus Point ([the focus pool](spellcasting.md#focus-pool-and-spell-proficiency)). A record that
gives points without a spell adds a whole number, 1 to 3, to the engine list `$.focus.points`. The number of every rule counts,
also when two rules add the same one, and the pool never holds more than 3.

A text that gives a pool only to a character without one is judged once, when the character gains the record. A focus spell
gained at a later level then adds its own point.

<!-- docs-check: not a whole example — two rules on their own -->
```yaml
- key: focus-pool                 # "You start with a focus pool of 2 Focus Points."
  effect: core/add-to-list
  inputs:
    list: $.focus.points
    value: {type: core/int, literal: 2}
- key: first-focus-point          # "If you don't have one, you gain a focus pool of 1 Focus Point."
  asked: on-gain
  prerequisites:
  - hasChoice: {name: $.focus.pool, equals: {type: core/int, value: 0}}
  effect: core/add-to-list
  inputs:
    list: $.focus.points
    value: {type: core/int, literal: 1}
```

### `addTo` on a question

A question can name the list its answer goes to:

```yaml
- key: choice-assurance-skill
  choice:
    name: $.feats.assurance.skill
    label: Skill
    type: core/skill
    addTo: $.feats.assurance.skills     # adds the answer; leaves out skills already on the list
    cases:
      - {key: acrobatics, value: acrobatics}
      - {key: athletics, value: athletics}
```

The reader expands `addTo` into the `add-to-list` rule above, keyed `<question key>-add`, and into a `distinct` over the same list. The wire form (`omen-archive wire`) carries only the expanded rules, so tools and presenters treat both spellings alike. Writing `add-to-list` by hand stays valid for rules that add something other than a question's answer. A question with `multiple:` can't use `addTo`.

## Leaving items out

`distinct` is the one "different from" field of a question. Beside a `$` path (another question or a built-in), it takes the items of a list:

<!-- docs-check: not a whole example — two spellings shown on their own -->
```yaml
distinct: {list: $.feats.assurance.skills}
distinct: [$.ancestry.name, {list: $.feats.assurance.skills}]
```

It is **one-way**: a question leaves out only items that rules authored before it added (earlier copies, earlier levels), so retraining an earlier copy never invalidates a later one. `addTo` implies it for its own list; `distinct: false` lets a question's answer repeat an item already on the list, or an earlier copy's answer.

## Offering options by rank

A question's case holds no condition, so an option offered only at some ranks goes on a list. Declare a typed list, add each option under a `hasChoice` on the rank read (`$.skills.<skill>.rank`, `$.armor.<unarmored, light, medium or heavy>.rank` or `$.saves.<fortitude, reflex or will>.rank`) that names the ranks as words, and name the list in the question: `allowedFrom` with a `lockedReason` lists the other options, locked with the reason, and `optionsFrom` leaves them out. Use `optionsFrom` when the rank decides what the book offers at all (Armor Proficiency). The question takes the same condition as a prerequisite, so it isn't asked when no option is eligible. Declare and fill the list before the question, in authored order: a question applied while its list is empty freezes the list empty.

<!-- docs-check: not a whole example — two of the list's rules and the question, shown on their own -->
```yaml
- key: allow-skill-diplomacy
  effect: core/add-to-list
  prerequisites:
  - hasChoice:
      name: $.skills.diplomacy.rank
      oneOf: [untrained, trained]
  inputs:
    list: $.feats.marshal-dedication.marshal-skill-options
    value: {type: core/skill, literal: diplomacy}
- key: choice-marshal-skill
  prerequisites:
  - hasChoice:
      name: $.skills.diplomacy.rank
      oneOf: [untrained, trained]
  choice:
    name: $.feats.marshal-dedication.marshal-skill
    label: Marshal Skill
    allowedFrom: $.feats.marshal-dedication.marshal-skill-options
    lockedReason: You're already an expert in this skill.
    type: core/skill
    cases:
    - {key: diplomacy, value: diplomacy}
```

The rank read is the rank the character holds as the level begins, plus the skill increases the player chose for that level, so the options don't depend on the order of the level's rules (see [expressions](expressions.md#ranks)). A rule with [`asked: on-gain`](rules-and-inputs.md#conditions-judged-once) also counts the ranks that other records give at that level: use it when the text says "if you were already trained".

## Reading a list

- `hasChoice: {name: $.druid.orders, contains: '@class.druid.orders.leaf'}` tests a list for a value. The value is bare because the list's declaration gives its type; a test of anything else (a repeatable choice, a list nobody declares) spells the type: `contains: {type: core/int, value: 1}`.
- `(count $.list)` and `(contains $.list item)` read a list in a [sheet expression](expressions.md#counting-a-list): the number of items, and whether the list has one.
- `{choiceList: $.list}` reads a list as an input once a rule has declared it or added to it.
- `$.list[].field` reads **one field of every item**, in list order, duplicates kept: `$.deity.spells[].rank` is the list of the `rank` fields of the entries of `$.deity.spells`. A condition (the `name` of a `hasChoice`) may project. A rule input may not: from format 6 a field of every item is not an input source, so read the list with `{choiceList: $.list}` or one item's field with a field read.
  - The field is typed against the declaration. For an entry list it is one of the entry's declared fields; for a record list, a field of the record. A field of a record may follow an entry field: `$.deity.spells[].spell.traits`.
  - There is no `[n]`: a position is unstable, so a rule that needs one item filters on a field.
  - `[]` makes the path a query. A declaration, an `add-to-list` target and a saved answer's address take the plain path, and refuse `[]`.

## Rules for each item

`forEach: <list>` on a rule runs the rule once for each item of a list, after the character's other rules. The list is a plain `$` path of a declared list, and a rule that writes it is refused. An input reads the item as `{item: true}`, or one field of an entry as `{item: true, field: name}`. A text input may hold `{item}` or `{item.field}` for the item and `{$.path}` for the answer to a question; the whole text is the string a translation replaces, `{{` and `}}` write braces. The output of each run depends on the rule and the item, so an item that leaves the list takes only its own output with it.

A rule can also run once for each copy of a feat the character has, with `forEach: $.feats.<feat>.copies` (an engine read, so no record declares it). A copy taken at a later level runs the rule at that level:

```yaml
key: language-pick-each-multilingual
forEach: $.feats.multilingual.copies
effect: core/add-to-list
inputs:
  list: $.languages.picks
  value: {type: core/int, literal: 1}
```
