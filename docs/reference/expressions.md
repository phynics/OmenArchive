# Sheet Expressions

A sheet expression computes a whole number from the character: how many uses a pool has, how much a
modifier adds, or whether a rule applies. This page describes the expression language of the current
format.

## Where expressions appear

An input that takes a sheet value takes either a whole number or an expression. In this archive they
appear in:

| Field | What the number means | Example |
|---|---|---|
| `value`, `amount` | A number added or set | `value: (max 1 (divide $.level 2))` |
| `maximum` | A pool's size | `maximum: (add 2 $.attributes.int)` |
| `requires` | A condition: the rule applies when it is 1 | `requires: (gte $.skills.diplomacy.rank master)` |

In an authored file an expression is bare, as above. The decoded wire form wraps it as
`[[ (max 1 (divide $.level 2)) ]]`; both forms mean the same thing.

## Grammar

```text
expression := number | read | word | '(' name expression* ')'
number     := an integer or decimal literal, such as 2 or 0.5
read       := a $ path, such as $.level or $.skills.diplomacy.rank
word       := lowercase letters, digits and hyphens, such as master or athletics
name       := one of the operator names in the table below
```

Tokens are separated by spaces and parentheses. An expression is written in prefix form: the
operator comes first, then its arguments. A word is a rank (see [Ranks](#ranks)), an armor category
(see [Worn armor and the held shield](#worn-armor-and-the-held-shield)) or the item argument of
`contains`; it has no other use.

## Operators

| Operator | Arguments | Result |
|---|---|---|
| `add` | 1 or more | The sum |
| `subtract` | 2 | The first minus the second |
| `multiply` | 1 or more | The product |
| `divide` | 2 | The first divided by the second |
| `floor` | 1 | Rounded down |
| `ceil` | 1 | Rounded up |
| `min` | 1 or more | The smallest |
| `max` | 1 or more | The largest |
| `gte` | 2 | 1 if the first is greater than or equal to the second, else 0 |
| `gt` | 2 | 1 if the first is greater than the second, else 0 |
| `lte` | 2 | 1 if the first is less than or equal to the second, else 0 |
| `lt` | 2 | 1 if the first is less than the second, else 0 |
| `eq` | 2 | 1 if the two are equal, else 0 |
| `and` | 1 or more | 1 if every argument is 1 or more, else 0 |
| `or` | 1 or more | 1 if any argument is 1 or more, else 0 |
| `not` | 1 | 1 if the argument is less than 1, else 0 |
| `count` | 1 | The number of items of a list. The argument is the `$` path of a declared list |
| `contains` | 2 | 1 if a list has an item, else 0. The first argument is the `$` path of a declared list |

## Numbers and conditions

- **A condition is a number.** The comparison operators and `and`, `or` and `not` give 1 when they
  hold and 0 when they don't. A condition can be used in arithmetic: `(add 1 (gte
  $.spellcasting.proficiency master))` is 2 for a master and 1 below.
- **A condition holds when its value is 1 or more.** `requires` applies its rule only then.
- **Rounding happens once, at the end.** Intermediate values keep their fractions, and the final
  value is rounded down to a whole number. `(divide $.level 2)` at 5th level is 2.5 while it is
  computed, and 2 as the result. `floor` and `ceil` round where they are written.

## Reads

A read is a `$` path that gives a whole number. The engine provides these, and the core module's
descriptor lists every read it provides under `reads` (`mechanics/me.atkn.omen.pf2e.playercore.json`):

| Read | Value |
|---|---|
| `$.level` | The character's level, 1 to 20 |
| `$.attributes.<str, dex, con, int, wis or cha>` | The attribute modifier |
| `$.skills.<skill>.rank` | The skill's proficiency rank, compared with a rank word; `lore` is the best rank among the character's Lore skills |
| `$.armor.<unarmored, light, medium or heavy>.rank` | The proficiency rank in that kind of armor, compared the same way |
| `$.weapons.<weapon>.rank` | The proficiency rank in a whole weapon category (`unarmed`, `simple`, `martial`, `advanced`), or the best rank with a weapon of a group or with one weapon, compared the same way; `any` is the best rank with any weapon or unarmed attack |
| `$.weapons.<unarmed, simple, martial or advanced>.<weapon-group>.rank` | The best proficiency rank with a weapon of that category and that weapon group, compared the same way |
| `$.saves.<fortitude, reflex or will>.rank` | The proficiency rank in that saving throw, compared the same way |
| `$.spellcasting.proficiency` | The character's spell attack and spell DC rank, compared the same way |
| `$.class.dc` | The class DC of the character's class |
| `$.class.<class>.dc` | The class DC of a class the character has |
| `$.feats.<feat>.class-dc` | The class DC a feat uses |
| `$.feats.<feat>.given-by-another` | 1 when another record gives the character that feat, 0 when none does; a feat the player picks doesn't count |
| `$.class-features.<feature>.held` | 1 when the character has a class feature of that file name, from any class and any book, 0 when not |
| `$.archetype.<archetype>.feat-count` | How many feats the character has from that archetype, dedication included |
| `$.spellcasting.slot-rank` | The highest spell rank the character has a spell slot of, 0 to 10; 0 with no slots or only cantrips |
| `$.heritage.versatile` | 1 when the character's heritage is a versatile heritage, 0 when not |
| `$.focus.pool` | The most Focus Points the character's focus pool holds, 0 to 3; 0 with no pool |
| `$.speed.land` | The character's land Speed in feet |
| `$.armor.worn.category` | The category of the worn armor, compared with a word (unarmored, light, medium, heavy); unarmored with none |
| `$.armor.worn.potency` | The potency rune of the worn armor, 0 with none or while the armor isn't invested |
| `$.armor.worn.dexterity` | The Dexterity modifier used for Armor Class after the worn armor's cap |
| `$.armor.worn.check-penalty` | What the worn armor takes off Strength and Dexterity skill checks, 0 or below; 0 with none or with enough Strength |
| `$.armor.worn.speed-penalty` | The feet the worn armor takes off the land Speed, 0 or below; 0 with none |
| `$.shield.held.ac-bonus` | The bonus to Armor Class the held shield gives when raised, 0 with none |
| `$.shield.held.level` | The held shield's item level, 0 with none |
| `$.class.hit-points` | The hit points the class record states |
| `$.ancestry.hit-points` | The hit points the ancestry record states |
| `$.heritage.hit-points` | The hit points the heritage record states |
| `$.strike.rank` | The proficiency rank of the Strike whose damage is worked out, compared with a rank word |
| `$.strike.melee` | 1 when the Strike whose damage is worked out is melee, 0 when it is ranged |

A read can also name a question the record's rules declare, when its answer is a whole number. Reads
that give text or lists, such as `$.ancestry.name`, can't be used as a value in an expression. A list
can be the first argument of `count` and `contains`. A single Lore skill has no rank read of its own.

**Weapon ranks.** `$.weapons.<weapon>.rank` takes a category (`unarmed`, `simple`, `martial`, `advanced`), a weapon group (`bow`), one
weapon by its file name (`sawtooth-saber`) or `any`. A category's rank is the one the character has in all of it, so a rank for some of its weapons
doesn't count. A group's rank is the best rank with one of its weapons, whether the category, the group, a trait or the weapon's own name gives it:
"trained in at least one firearm" is `(gte $.weapons.firearm.rank trained)`. It reads the weapons of the character's books.
`$.weapons.<category>.<group>.rank` is the same for the group's weapons of one category: "trained in martial firearms" is
`(gte $.weapons.martial.firearm.rank trained)`. `any` is the best of all, for "expert in any kind of weapon or unarmed attack".

**Traditions.** The list `$.spellcasting.<any, focus, innate or list>.traditions` holds the traditions of the character's spells, each once:
of all spells, of the focus spells, of the innate spells, or of the spells that the character prepares or learns from the tradition's list, as a
cleric, a wizard or a bard does. `list` includes an archetype that gives only cantrips, and leaves out one whose cantrips are a few named spells.
`(contains $.spellcasting.any.traditions divine)` is "ability to cast divine spells". The list
`$.spellcasting.innate.<ancestry>.traditions` holds the tradition of the innate spells from each heritage and feat with that ancestry's trait, one
item for each such record. A character with no such spells has an empty list, so the condition doesn't hold.

**Copies of a feat.** The list `$.feats.<feat>.copies` holds one item for each copy of that feat the
character has, granted copies included, numbered 1, 2, 3. `(count $.feats.multilingual.copies)` is how
many copies the character has. A rule with `forEach: $.feats.<feat>.copies` runs once for each copy, at
the level the copy is taken (see [Rules for each item](character-lists.md#rules-for-each-item)).

**The movements.** The list `$.speed.movements` holds the movements the character always has a Speed in, as `add-speed` writes
them (`land`, `swim`). A question with `optionsFrom: $.speed.movements` offers only those: "your Speed, climb Speed or swim Speed
(your choice)".

**Another record gives the feat.** `$.feats.<feat>.given-by-another` is 1 when a record gives the character the feat, without the
record that asks: "if you would automatically gain that feat, you instead gain another". A rule compares it in its
prerequisites, `hasChoice: {name: $.feats.alchemical-crafting.given-by-another, equals: {type: core/int, value: 1}}`, which
holds for a giver from any book, so the rule doesn't name them. The character has the feat once, whoever gives it. A giver that comes at a
later level opens the rule from that level.

**A class feature by its name.** `$.class-features.<feature>.held` is 1 when the character has a class feature of that file name at
the level that is judged, whichever class and book gives it: "if you gain the weapon expertise class feature". A rule compares it in its
prerequisites, `hasChoice: {name: $.class-features.weapon-expertise.held, equals: {type: core/int, value: 1}}`, and applies from the level
the feature comes. Classes of later books count without a change to the rule. A feature that a class archetype takes away doesn't
count, and an option of a class, such as an order, isn't a class feature. For a feature of one class, use `has`.

**Reads of a Strike.** `$.strike.rank`, `$.strike.melee` and the list `$.strike.traits` (the traits of
the Strike's weapon or unarmed attack, as lowercase words) read the Strike whose damage is worked out.
Only the `amount` and `requires` of a `core/add-modifier` whose every target is Strike damage
(`strike-damage`, `melee-strike-damage`) can read them; the sheet works such a modifier out once for each
Strike. A thrown weapon's ranged Strike is not melee. Anywhere else a Strike read is an error.

```yaml
key: finesse-damage
effect: core/add-modifier@2
inputs:
  target: melee-strike-damage
  amount: (max 0 (subtract $.attributes.dex $.attributes.str))
  type: untyped
  requires: (contains $.strike.traits finesse)
```

## Ranks

A rank is a word in an expression and in a `hasChoice`: untrained, trained, expert, master or legendary. A comparison reads
the words by position, so `(gte $.skills.diplomacy.rank master)` holds for master and legendary.
Comparing a rank read with a number is an error that names the word to use. Attribute reads and the
level stay number.

A `hasChoice` beside a rank read takes one word in `equals`, or a list of words in `oneOf`: `hasChoice: {name: $.skills.arcana.rank,
oneOf: [master, legendary]}`. It holds only for the ranks it names, so "at least master" names both. A number, a value with a type
and `contains` are errors there. Any other name, such as a question whose answer is a whole number, takes a value with its type.

**When a rank is read.** A skill, weapon, armor or saving throw rank that a rule's condition reads is the rank the character
holds as the level begins, plus the skill increases the player chose for that level. A rank another rule
grants at the same level doesn't count until the next level, so a rule that offers an option by rank
offers the same options whatever order the level's other rules apply in. A `hasChoice` on one of these
reads and an expression that reads one are read alike.

## Worn armor and the held shield

`$.armor.worn.category` is the category of the armor the character wears: unarmored, light, medium or
heavy, in that order. A comparison reads the words by position, as it reads ranks, so
`(gte $.armor.worn.category medium)` holds in medium and heavy armor. With no armor on, or in an armor
whose category is unarmored, it is unarmored. `$.armor.worn.group` is a list with the armor's group in it, empty
with no armor or an armor that has no group, so `(contains $.armor.worn.group plate)` holds in plate armor.
`$.armor.worn.potency` is the number of the armor's potency rune, built in or etched, and 0 while the armor isn't
invested. `$.armor.worn.dexterity` gives Dexterity’s contribution to Armor Class after applying the worn armor’s cap.
`$.armor.worn.check-penalty` and `$.armor.worn.speed-penalty` are what the armor takes off, 0 or
below, after its Strength value is compared with the character's Strength modifier: `-2`, or 0 when it takes
nothing off. The two `$.shield.held` reads give the numbers of the shield the character holds, whether or not it is
raised.

Only the character sheet knows what is worn and held. An input the sheet works out can read these
(`amount`, `value`, `maximum`, `requires`). A prerequisite can't, and the rules of an item can't.

```yaml
key: unarmored-speed-bonus
effect: core/add-modifier@2
inputs:
  target: speed
  amount: 10
  type: status
  requires: (eq $.armor.worn.category unarmored)
```

## Counting a list

`(count $.some.list)` is the number of items of a list a rule declares (0 when the character has
none). `(contains $.some.list item)` is a condition: it holds when the list has the item. The first
argument is the `$` path of a declared list. The item is a bare word such as `athletics`, a number, or
the `$` path of a question's answer. Both take part in arithmetic and comparisons like any other value,
so `(multiply 2 (count $.feats.my-feat.skills))` gives two hit points per item. The operator table
lists `count` (one argument) and `contains` (two). See [Character lists](character-lists.md).

## When an expression can't be evaluated

An expression has no value when it is malformed (an unmatched parenthesis, an unknown operator or a
wrong number of arguments), when it divides by zero, or when a read names nothing the character has.
Such an expression has no value. It is never read as 0 or as a condition that doesn't hold: a reader
shows it as not checked, and leaves the decision to the player. `omen-archive validate` reports each of
these mistakes with the record and the line, so check an archive before publishing it.

## Examples from the archive

| Expression | At | Value |
|---|---|---|
| `(max 1 (divide $.level 2))` | 1st level; 7th level | 1; 3 |
| `(floor (divide $.level 2))` | 7th level | 3 |
| `(add 2 $.attributes.int)` | Intelligence +3 | 5 |
| `(multiply 3 $.archetype.fighter.feat-count)` | two fighter archetype feats | 6 |
| `(gte $.skills.diplomacy.rank master)` | master in Diplomacy; expert | 1; 0 |
| `(and (gte $.attributes.str 5) (gte $.skills.intimidation.rank master))` | Strength +5, master in Intimidation | 1 |
| `(multiply 2 (count $.feats.my-feat.skills))` | three skills on the list | 6 |
