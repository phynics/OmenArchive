# Module core

Module `me.atkn.omen.pf2e.playercore`, revision 1. Depends on: none.

Rules refer to it with the alias `core`, declared in a publication's `mechanicsModules`.

## Lists

Character lists the module declares for the engine. Rules add to and read them like a list a record declares (<doc:character-lists>).

| List | Holds | Label |
|---|---|---|
| `$.ancestry.feat-ancestries` | `string` | Feat ancestries |
| `$.class.key-attribute-options` | `attribute` | Key attribute options |
| `$.background.attribute-options` | `attribute` | Background attribute options |
| `$.skills.substitutions` | entries of `skill` (`skill`), `substitute` (`skill`) | Skill substitutions |
| `$.crafting.formulas` | any record under `omen://item` | Formulas |
| `$.archetype.early-dedications` | `feat-id` | Early dedications |
| `$.languages.picks` | `int` | Language picks |
| `$.languages.granted` | `language` | Granted languages |
| `$.strikes.unarmed` | entries of `damageDice` (`string`), `damageType` (`damage-type`), `group` (`weapon-group`), `name` (`string`), `range` (`int`, optional), `traits` (`trait-list`), `when` (`string`, optional) | Unarmed attacks |
| `$.size.changes` | entries of `max` (`size`, optional), `size` (`size`, optional), `step` (`int`, optional) | Size changes |
| `$.strikes.changes` | entries of `addTraits` (`trait-list`, optional), `attack` (`string`, optional), `damageDice` (`string`, optional), `dice` (`int`, optional), `dieStep` (`int`, optional), `from` (any record, optional), `range` (`int`, optional), `removeTraits` (`trait-list`, optional), `weapon` (`weapon-reference`, optional), `weapons` (`weapon-designation`, optional), `when` (`string`, optional) | Strike changes |
| `$.attributes.changes` | entries of `amount` (`int`), `attribute` (`attribute`) | Attribute changes |
| `$.companion.names` | `string` | Companion name |
| `$.companions.active` | entries of `count` (`int`), `trait` (`string`) | Active companions |
| `$.class.withheld-features` | any record under `omen://class` | Withheld class features |
| `$.class.withheld-skills` | `skill` | Withheld class skills |
| `$.class.withheld-armor` | `armor-designation` | Withheld class armor |
| `$.class.additional-skills` | `int` | Additional class skills |

## Reads

The `$` reads the engine provides. A rule reads them without a rule that defines them.

| Read | Gives | Stage | Value |
|---|---|---|---|
| `$.level` | `int` | builder | The character's level, 1 to 20 |
| `$.attributes.<str, dex, con, int, wis or cha>` | `int` | builder | The attribute modifier |
| `$.<ancestry, heritage, background or class>.<name or path>` | `string` | builder | The name or the path of the record in an identity slot |
| `$.class.dc` | `int` | sheet | The class DC of the character's class |
| `$.class.<class>.dc` | `int` | sheet | The class DC of a class the character has |
| `$.feats.<feat>.class-dc` | `int` | sheet | The class DC a feat uses |
| `$.skills.<skill>.rank` | `int`, compared with a `rank` word | builder | The skill's proficiency rank, compared with a rank word; `lore` is the best rank among the character's Lore skills |
| `$.armor.<unarmored, light, medium or heavy>.rank` | `int`, compared with a `rank` word | builder | The proficiency rank in that kind of armor, compared the same way |
| `$.weapons.<weapon>.rank` | `int`, compared with a `rank` word | builder | The proficiency rank in a whole weapon category (`unarmed`, `simple`, `martial`, `advanced`), or the best rank with a weapon of a group or with one weapon, compared the same way; `any` is the best rank with any weapon or unarmed attack |
| `$.weapons.<unarmed, simple, martial or advanced>.<weapon-group>.rank` | `int`, compared with a `rank` word | builder | The best proficiency rank with a weapon of that category and that weapon group, compared the same way |
| `$.saves.<fortitude, reflex or will>.rank` | `int`, compared with a `rank` word | builder | The proficiency rank in that saving throw, compared the same way |
| `$.feats.<feat>.copies` | a list of `int` | builder | One item for each copy of that feat the character has, granted copies included |
| `$.feats.<feat>.given-by-another` | `int` | builder | 1 when another record gives the character that feat, 0 when none does; a feat the player picks doesn't count |
| `$.class-features.<feature>.held` | `int` | builder | 1 when the character has a class feature of that file name, from any class and any book, 0 when not |
| `$.archetype.<archetype>.feat-count` | `int` | builder | How many feats the character has from that archetype, dedication included |
| `$.spellcasting.proficiency` | `int`, compared with a `rank` word | builder | The character's spell attack and spell DC rank, compared the same way |
| `$.spellcasting.slot-rank` | `int` | builder | The highest spell rank the character has a spell slot of, 0 to 10; 0 with no slots or only cantrips |
| `$.spellcasting.<any, focus, innate or list>.traditions` | a list of `string` | builder | The traditions of the character's spells: all of them, the focus spells, the innate spells, or those the character prepares or learns from the tradition's list |
| `$.spellcasting.innate.<ancestry>.traditions` | a list of `string` | builder | The tradition of the innate spells from each heritage and feat of that ancestry, one item for each such record |
| `$.heritage.versatile` | `int` | builder | 1 when the character's heritage is a versatile heritage, 0 when not |
| `$.focus.pool` | `int` | builder | The most Focus Points the character's focus pool holds, 0 to 3; 0 with no pool |
| `$.speed.land` | `int` | builder | The character's land Speed in feet |
| `$.speed.movements` | a list of `string` | builder | The movements the character always has a Speed in: land, climb, swim, fly, burrow |
| `$.armor.worn.category` | `int`, compared with a `armor-category` word | sheet | The category of the worn armor, compared with a word (unarmored, light, medium, heavy); unarmored with none |
| `$.armor.worn.group` | a list of `string` | sheet | The group of the worn armor, a list of one; empty with none |
| `$.armor.worn.potency` | `int` | sheet | The potency rune of the worn armor, 0 with none or while the armor isn't invested |
| `$.armor.worn.dexterity` | `int` | sheet | The Dexterity modifier used for Armor Class after the worn armor's cap |
| `$.armor.worn.check-penalty` | `int` | sheet | What the worn armor takes off Strength and Dexterity skill checks, 0 or below; 0 with none or with enough Strength |
| `$.armor.worn.speed-penalty` | `int` | sheet | The feet the worn armor takes off the land Speed, 0 or below; 0 with none |
| `$.shield.held.ac-bonus` | `int` | sheet | The bonus to Armor Class the held shield gives when raised, 0 with none |
| `$.shield.held.level` | `int` | sheet | The held shield's item level, 0 with none |
| `$.class.hit-points` | `int` | builder | The hit points the class record states |
| `$.ancestry.hit-points` | `int` | builder | The hit points the ancestry record states |
| `$.heritage.hit-points` | `int` | builder | The hit points the heritage record states |
| `$.strike.rank` | `int`, compared with a `rank` word | strike | The proficiency rank of the Strike whose damage is worked out, compared with a rank word |
| `$.strike.melee` | `int` | strike | 1 when the Strike whose damage is worked out is melee, 0 when it is ranged |
| `$.strike.traits` | a list of `string` | strike | The traits of the weapon or unarmed attack of the Strike whose damage is worked out |

## Value types

| Type | Rev | Shape |
|---|---|---|
| `action-id` | 1 | `{"kind":"string"}` |
| `armor-designation` | 1 | `{"additionalProperties":false,"kind":"object","properties":{"armorKind":{"kind":"enum","values":["unarmored","light","medium","heavy"]},"kind":{"kind":"enum","values":["type","specific"]},"name":{"kind":"string"}},"required":["kind"]}` |
| `attribute` | 1 | `{"kind":"enum","values":["str","dex","con","int","wis","cha"]}` |
| `bool` | 1 | `{"kind":"boolean"}` |
| `companion-id` | 1 | `{"kind":"string"}` |
| `crafting-specialty` | 1 | `{"kind":"vocabulary","name":"crafting-specialty"}` |
| `damage-type` | 1 | `{"kind":"vocabulary","name":"damage-type"}` |
| `domain-id` | 1 | `{"kind":"string"}` |
| `feat-choice-settings` | 1 | `{"kind":"map","values":{"kind":"oneOf","options":[{"additionalProperties":false,"kind":"object","properties":{"kind":{"kind":"enum","values":["fixed"]},"value":{"additionalProperties":false,"kind":"object","properties":{"payload":{"kind":"any"},"revision":{"kind":"integer"},"typeID":{"kind":"string"}},"required":["payload","revision","typeID"]}},"required":["kind","value"]},{"additionalProperties":false,"kind":"object","properties":{"kind":{"kind":"enum","values":["from"]},"values":{"items":{"additionalProperties":false,"kind":"object","properties":{"payload":{"kind":"any"},"revision":{"kind":"integer"},"typeID":{"kind":"string"}},"required":["payload","revision","typeID"]},"kind":"array"}},"required":["kind","values"]},{"additionalProperties":false,"kind":"object","properties":{"kind":{"kind":"enum","values":["choice"]},"name":{"kind":"string"}},"required":["kind","name"]}]}}` |
| `feat-id` | 1 | `{"kind":"string"}` |
| `feature-id` | 1 | `{"kind":"string"}` |
| `heritage-id` | 1 | `{"kind":"string"}` |
| `int` | 1 | `{"kind":"integer"}` |
| `item-id` | 1 | `{"kind":"string"}` |
| `item-id-list` | 1 | `{"items":{"kind":"string"},"kind":"array"}` |
| `language` | 1 | `{"kind":"vocabulary","name":"language"}` |
| `list-display` | 1 | `{"kind":"enum","values":["items","count","hidden"]}` |
| `list-entry` | 1 | `{"kind":"any"}` |
| `list-item` | 1 | `{"kind":"any"}` |
| `list-path` | 1 | `{"kind":"string"}` |
| `list-value-type` | 1 | `{"kind":"oneOf","options":[{"kind":"string"},{"additionalProperties":false,"kind":"object","properties":{"records":{"kind":"string"}},"required":["records"]},{"additionalProperties":false,"kind":"object","properties":{"entry":{"kind":"map","values":{"kind":"oneOf","options":[{"kind":"string"},{"additionalProperties":false,"kind":"object","properties":{"records":{"kind":"string"}},"required":["records"]}]}}},"required":["entry"]}]}` |
| `proficiency-rank` | 1 | `{"kind":"enum","values":[0,2,4,6,8]}` |
| `resource-filter` | 1 | `{"additionalProperties":true,"kind":"object","properties":{},"required":[]}` |
| `roll-description` | 1 | `{"additionalProperties":false,"kind":"object","properties":{"description":{"items":{"additionalProperties":false,"kind":"object","properties":{"action":{"additionalProperties":false,"kind":"object","properties":{"_0":{"kind":"string"}},"required":["_0"]},"anyAttack":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"anyAttribute":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"anySavingThrow":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"anySkill":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"armorClass":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"attribute":{"additionalProperties":false,"kind":"object","properties":{"_0":{"kind":"enum","values":["str","dex","con","int","wis","cha"]}},"required":["_0"]},"initiative":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"meleeStrikeDamage":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"movementSpeed":{"additionalProperties":false,"kind":"object","properties":{"_0":{"kind":"string"}},"required":["_0"]},"perception":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"savingThrow":{"additionalProperties":false,"kind":"object","properties":{"_0":{"kind":"enum","values":["fortitude","reflex","will"]}},"required":["_0"]},"skill":{"additionalProperties":false,"kind":"object","properties":{"_0":{"additionalProperties":false,"kind":"object","properties":{"acrobatics":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"arcana":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"athletics":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"crafting":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"deception":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"diplomacy":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"intimidation":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"lore":{"additionalProperties":false,"kind":"object","properties":{"_0":{"kind":"string"}},"required":["_0"]},"medicine":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"nature":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"occultism":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"performance":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"religion":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"society":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"stealth":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"survival":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"thievery":{"additionalProperties":false,"kind":"object","properties":{},"required":[]}},"required":[]}},"required":["_0"]},"speed":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"spellAttack":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"strikeDamage":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"weaponAttack":{"additionalProperties":false,"kind":"object","properties":{"_0":{"additionalProperties":false,"kind":"object","properties":{"filter":{"additionalProperties":false,"kind":"object","properties":{"_0":{"additionalProperties":false,"kind":"object","properties":{"group":{"kind":"vocabulary","name":"weapon-group"},"kind":{"additionalProperties":false,"kind":"object","properties":{"advanced":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"any":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"anyNonAdvanced":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"martial":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"simple":{"additionalProperties":false,"kind":"object","properties":{},"required":[]},"unarmed":{"additionalProperties":false,"kind":"object","properties":{},"required":[]}},"required":[]}},"required":["group","kind"]}},"required":["_0"]},"specific":{"additionalProperties":false,"kind":"object","properties":{"_0":{"kind":"string"}},"required":["_0"]}},"required":[]}},"required":["_0"]}},"required":[]},"kind":"array"}},"required":[]}` |
| `saving-throw` | 1 | `{"kind":"enum","values":["fortitude","reflex","will"]}` |
| `sheet-value` | 1 | `{"kind":"any"}` |
| `size` | 1 | `{"kind":"vocabulary","name":"size"}` |
| `skill` | 1 | `{"additionalProperties":false,"kind":"object","properties":{"kind":{"kind":"enum","values":["acrobatics","arcana","athletics","crafting","deception","diplomacy","intimidation","medicine","nature","occultism","performance","religion","society","stealth","survival","thievery","lore"]},"name":{"kind":"string"}},"required":["kind"]}` |
| `string` | 1 | `{"kind":"string"}` |
| `terrain` | 1 | `{"kind":"vocabulary","name":"terrain"}` |
| `trait-list` | 1 | `{"items":{"kind":"string"},"kind":"array"}` |
| `uuid` | 1 | `{"kind":"string"}` |
| `weapon-designation` | 1 | `{"additionalProperties":false,"kind":"object","properties":{"familiar":{"kind":"enum","values":[true]},"kind":{"kind":"enum","values":["filter","specific"]},"name":{"kind":"string"},"range":{"kind":"enum","values":["melee","ranged"]},"trait":{"kind":"string"},"usage":{"kind":"vocabulary","name":"item-usage"},"weaponGroup":{"kind":"vocabulary","name":"weapon-group"},"weaponKind":{"kind":"enum","values":["unarmed","simple","martial","advanced","any","any-non-advanced"]}},"required":["kind"]}` |
| `weapon-group` | 1 | `{"kind":"vocabulary","name":"weapon-group"}` |
| `weapon-kind` | 1 | `{"kind":"enum","values":["unarmed","simple","martial","advanced","any","any-non-advanced"]}` |
| `weapon-reference` | 1 | `{"kind":"string"}` |

## Effects

- <doc:core-add-action-2>
- <doc:core-add-armor-proficiency-3>
- <doc:core-add-class-dc-2>
- <doc:core-add-defense>
- <doc:core-add-feat-3>
- <doc:core-add-feature-2>
- <doc:core-add-hit-points-2>
- <doc:core-add-item-3>
- <doc:core-add-modifier-2>
- <doc:core-add-note>
- <doc:core-add-perception>
- <doc:core-add-resistance-4>
- <doc:core-add-resource-pool>
- <doc:core-add-saving-throw-2>
- <doc:core-add-sense-3>
- <doc:core-add-skill-increase-3>
- <doc:core-add-speed-2>
- <doc:core-add-to-list>
- <doc:core-add-trait>
- <doc:core-add-weapon-die-step>
- <doc:core-add-weapon-proficiency-4>
- <doc:core-declare-list-2>
