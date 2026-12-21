import { isPokemonEx } from './pokemon-ex';
import type { Pokemon } from '../../../sim/pokemon';

function isDelta(pokemon: Pokemon): boolean {
	return pokemon.species.forme === 'Delta';
}
export const Abilities: import('../../../sim/dex-abilities').ModdedAbilityDataTable = {


shadymove: {
	name: "Shady Move",
	gen: 3,
	rating: 2,
	desc: "Takes 1/16 of the foe's max HP at the end of each turn, and heals the user for that amount.",
	shortDesc: "Takes 1/16 of the foe's max HP at the end of each turn, and heals recipiant.",
	onResidual(pokemon) {
		const target = pokemon.side.foe.active[pokemon.position];
		if (!target || target.fainted || target.hp <= 0) return;

		const damage = this.damage(target.maxhp / 16, target, pokemon);
		if (damage) {
			this.add('-activate', pokemon, 'ability: Shady Move');
			this.heal(damage, pokemon, pokemon);
		}
	},
},

dragoncurse: {
	name: "Dragon Curse",
	gen: 3,
	rating: 2,
	shortDesc: "The opposing Pokémon directly opposite this Pokémon loses 1/8 of its max HP each turn if it is a Delta species.",
	onResidual(pokemon) {
		const target = pokemon.side.foe.active[pokemon.position];
		if (!target || target.fainted || !isDelta(target)) return;

		this.damage(target.maxhp / 8, target, pokemon);
	},
},
	overzealous: {
		name: "Overzealous",
		gen: 3,
		rating: 3,
		desc: "This Pokemon's damaging moves do 30% more damage to Pokemon that are considered EX.",
		shortDesc: "This Pokemon's damaging moves do 30% more damage to Pokemon that are considered EX.",
		onBasePower(basePower, pokemon, target, move) {
			if (!target || move.category === 'Status' || !isPokemonEx(target)) return;
			return this.chainModify([13, 10]);
		},
	},
shieldveil: {
	name: "Shield Veil",
	gen: 3,
	rating: 3,
	desc: "This Pokemon and its allies are immune to super-effective moves.",
	onAnyEffectiveness(typeMod, target) {
		if (typeMod <= 0 || !target) return;

		const allyHasShieldVeil = target.side.active.some(pokemon =>
			pokemon && !pokemon.fainted && pokemon.hasAbility('shieldveil')
		);
		if (allyHasShieldVeil) return 0;
	},
},
extraliquid: {
	name: "Extra Liquid",
	gen: 3,
	rating: 3,
	onAnyDeductPP(target, source) {
		if (isPokemonEx(source)) return 1;
	},
},

deltaprotection: {
	name: "Delta Protection",
	gen: 3,
	rating: 3,
	shortDesc: "Reduces damage from opposing moves by 40% if the user is a Delta Pokemon.",
	onSourceModifyDamage(damage, source) {
		if (isDelta(source)) {
			return this.chainModify([4, 10]);
		}
	},
},

rejuvenator: {
	name: "Rejuvenator",
	gen: 3,
	rating: 3,
	shortDesc: "Heals 1/4 of its max HP when it switches out.",
	onSwitchOut(pokemon) {
		pokemon.heal(pokemon.baseMaxhp / 4);
	},
},

battleaura: {
	name: "Battle Aura",
	gen: 3,
	rating: 3,
	desc: "Add's 10% to the user's Attack and Special Attack for each Delta Pokemon in your party.",
	shortDesc: "Add's 10% to the user's ATK and SPA for each δ Pokemon in your party.",
	onModifyAtk(atk, pokemon) {
		const deltaCount = pokemon.side.pokemon.filter(
  		ally => !ally.fainted && isDelta(ally)
		).length;
 
		if (deltaCount) return this.chainModify([10 + deltaCount, 10]);
	},

	onModifySpA(spa, pokemon) {
		const deltaCount = pokemon.side.pokemon.filter(
			ally => !ally.fainted && isDelta(ally)
		).length;

		if (deltaCount) return this.chainModify([10 + deltaCount, 10]);
	},
},
tropicalheal: {
	name: "Tropical Heal",
	gen: 3,
	rating: 2,
	shortDesc: "Cures the status conditions of the holder's party when it switches out.",
	onSwitchOut(pokemon) {
		let curedAnyone = false;

		for (const ally of pokemon.side.pokemon) {
			if (ally.cureStatus()) curedAnyone = true;
		}

		if (curedAnyone) {
			this.add('-activate', pokemon, 'ability: Tropical Heal');
		}
	},
},
energyjump: {
	name: "Energy Jump",
	gen: 3,
	rating: 2,
	onResidual(pokemon) {
		const party = pokemon.side.pokemon;

		const donors = party.flatMap(ally =>
			ally.moveSlots
				.filter(slot => slot.pp > 1)
				.map(slot => ({ally, slot}))
		);
		if (!donors.length) return;

		const donor = this.sample(donors);
		const recipients = party.flatMap(ally =>
			ally !== donor.ally
				? ally.moveSlots
					.filter(slot => slot.pp < slot.maxpp)
					.map(slot => ({ally, slot}))
				: []
		);
		if (!recipients.length) return;

		const recipient = this.sample(recipients);
		donor.slot.pp--;
		recipient.slot.pp++;
		this.runEvent('RestorePP', recipient.ally, pokemon, this.effect);
	},
},
crushdraw: {
	name: "Crush Draw",
	gen: 3,
	rating: 2,
	onResidual(pokemon) {
		if (!this.randomChance(1, 2)) return;

		const moves = pokemon.moveSlots.filter(slot => slot.pp < slot.maxpp);
		if (!moves.length) return;

		this.sample(moves).pp++;
		this.runEvent('RestorePP', pokemon, pokemon, this.effect);
	},
},

deltacontrol: {
	name: "Delta Control",
	gen: 3,
	rating: 2,
	onResidual(pokemon) {
		const moves = pokemon.moveSlots.filter(slot => slot.pp < slot.maxpp);
		if (!moves.length) return;

		this.sample(moves).pp++;
		this.runEvent('RestorePP', pokemon, pokemon, this.effect);
	},
},

bedhead: {
	name: "Bedhead",
	gen: 3,
	rating: 2,
	onResidual(pokemon) {
		if (pokemon.status !== 'slp') return;

		const target = pokemon.side.foe.active[pokemon.position];
		if (!target || target.fainted) return;

		this.damage(target.maxhp / 8, target, pokemon, this.effect);
	},
},

dozing: {
	name: "Dozing",
	gen: 3,
	rating: 2,
	onResidual(pokemon) {
		if (pokemon.status !== 'slp') return;

		this.heal(pokemon.maxhp / 8, pokemon, pokemon, this.effect);
	},
},

shininghorn: {
	name: "Shining Horn",
	gen: 3,
	rating: 2,
	onTryHit(target, source, move) {
		if (!source || source === target || move.category === 'Status') return;

		
		if (target.side.pokemon.filter(ally => !ally.fainted).length !== 1) return;

		
		const attacker = this.dex.species.get(source.species.baseSpecies);
		const fossils = [
			"Aerodactyl", "Omanyte", "Omastar", "Kabuto", "Kabutops",
			"Lileep", "Cradily", "Anorith", "Armaldo",
		];

		if (target.ability === 'Shining Horn') return;

		if (fossils.includes(attacker.name) || attacker.prevo) return;

		this.add('-immune', target, '[from] ability: Shining Horn');
		return null;
	},
},


disguise: {
	inherit: true,
		onDamagePriority: 1,
		onDamage(damage, target, source, effect) {
			if (effect?.effectType === 'Move' && ['mimikyu', 'mimikyutotem', "mimikyudelta"].includes(target.species.id)) {
				this.add('-activate', target, 'ability: Disguise');
				this.effectState.busted = true;
				return 0;
			}
		},
		onCriticalHit(target, source, move) {
			if (!target) return;
			if (!['mimikyu', 'mimikyutotem', "mimikyudelta"].includes(target.species.id)) {
				return;
			}
			const hitSub = target.volatiles['substitute'] && !move.flags['bypasssub'] && !(move.infiltrates && this.gen >= 3);
			if (hitSub) return;

			if (!target.runImmunity(move)) return;
			return false;
		},
		onEffectiveness(typeMod, target, type, move) {
			if (!target || move.category === 'Status') return;
			if (!['mimikyu', 'mimikyutotem', "mimikyudelta"].includes(target.species.id)) {
				return;
			}

			const hitSub = target.volatiles['substitute'] && !move.flags['bypasssub'] && !(move.infiltrates && this.gen >= 3);
			if (hitSub) return;

			if (!target.runImmunity(move)) return;
			return 0;
		},
		onUpdate(pokemon) {
			if (['mimikyu', 'mimikyutotem', "mimikyudelta"].includes(pokemon.species.id) && this.effectState.busted) {
				const speciesid = pokemon.species.id === 'mimikyutotem' ? 'Mimikyu-Busted-Totem' : pokemon.species.id === 'mimikyudelta' ? 'Mimikyu-Busted-Delta' :
	'Mimikyu-Busted';
				pokemon.formeChange(speciesid, this.effect, true);
				
			}
		},
		flags: {
			failroleplay: 1, noreceiver: 1, noentrain: 1, notrace: 1, failskillswap: 1, cantsuppress: 1,
			breakable: 1, notransform: 1,
		},
		name: "Disguise",
		rating: 3.5,
		num: 209,
		gen: 3,
	},
deltablock: {
	name: "Delta Block",
	gen: 3,
	rating: 2,
	shortDesc: "While this Pokémon is active, opposing Pokémon can't change the weather.",
	onFoeSetWeather() {
		return false;
	},
},
solidshell: {
	name: "Solid Shell",
	gen: 3,
	rating: 3,

	onTryHit(target, source, move) {
		if (!isDelta(target) || !move.spreadHit) return;

		this.add('-immune', target, '[from] ability: Solid Shell');
		return false;
	},

	onAllyTryHit(target, source, move) {
		if (!isDelta(target) || !move.spreadHit) return;

		this.add('-immune', target, '[from] ability: Solid Shell');
		return false;
	},
},

deltaspikes: {
	name: "Delta Spikes",
	gen: 3,
	rating: 2,
onImmunity(type) {
	if (type === 'sandstorm') return false;
},
	onStart(pokemon) {
		if (!this.field.isWeather('sandstorm')) return;

	if (pokemon.side.foe.addSideCondition('spikes', pokemon, this.effect)) {
			
			this.add('-activate', pokemon, 'ability: Delta Spikes');
		}
	}
	
},


primalrecall: {
		name: "Primal Recall",
		gen: 3,
		rating: 2,
		onResidual(pokemon) {
		if (!this.randomChance(1, 2)) return;

		const moves = pokemon.moveSlots.filter(slot => slot.pp < slot.maxpp);
		if (!moves.length) return;

		this.sample(moves).pp++;
		this.runEvent('RestorePP', pokemon, pokemon, this.effect);
	},

	},

	deltamoon: {
	name: "Delta Moon",
	gen: 3,
	rating: 2,
	onFoeRestorePP(target, source) {
		if (!source || source.fainted || !source.isActive) return;
		this.damage(source.maxhp / 16, source, target, this.effect);
	},
},

deltaheal: {
	name: "Delta Heal",
	gen: 3,
	rating: 2,
	onResidual(pokemon) {
		const candidates = pokemon.side.pokemon.filter(ally =>
			!ally.fainted && ally.hp < ally.maxhp && isDelta(ally)
		);
		if (!candidates.length) return;

		const target = this.sample(candidates);
		const healed = this.heal(target.maxhp / 16, target, pokemon, this.effect);
		if (healed) {
			this.add('-activate', pokemon, 'ability: Delta Heal', target);
		}
	},
},

hardenedshell: {	
	name: "Hardened Shell",
	gen: 3,
	rating: 3,
onSourceModifyDamage(damage, source) {
		
			return this.chainModify(0.9);
		
	},}

};

