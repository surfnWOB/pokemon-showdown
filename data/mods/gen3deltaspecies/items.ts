import { isPokemonEx } from './pokemon-ex';
export const Items: import('../../../sim/dex-items').ModdedItemDataTable = {
	switch: {
		name: "Switch",
		spritenum: 437,
		fling: { basePower: 10 },
		gen: 3,
		desc: "Allows the holder to switch out even when trapped.",
		shortDesc: "Holder can switch out even when trapped.",
		onTrapPokemonPriority: -10,
		onTrapPokemon(pokemon) {
			pokemon.trapped = false;
		},
		onMaybeTrapPokemonPriority: -10,
		onMaybeTrapPokemon(pokemon) {
			pokemon.maybeTrapped = false;
		},
	},
	hermitscroll	: {
		name: "Hermit's Scroll",
		spritenum: 437,
		gen: 3,},
stoneenergy: {
		name: "Stone Energy",
		spritenum: 437,
		gen: 3},

	
	windstorm: {
		name: "Windstorm",
		spritenum: 437,
		gen: 3,
		desc: "When a foe damages the holder, removes the attacker's item and the items of adjacent foes.",
	shortDesc: "When hit by a foe's damaging move, removes items from adjacent foes.",
	onDamagingHit(damage, target, source) {
		if (damage <= 0 || source.isAlly(target)) return; 
		for (const foe of target.adjacentFoes()) {
			const item = foe.takeItem(target);
			if (!item) continue;

			this.add('-enditem', foe, item, '[from] item: Windstorm', `[of] ${target}`);
		}
	},condition: {
	onDamagingHit(damage, target, source) {
	if (!source.item) return;

	source.takeItem();
	target.useItem();

	},
},
	
	},
leppaberry: {
	inherit: true,
	onEat(pokemon) {
		const moveSlot = pokemon.moveSlots.find(move => move.pp === 0) ||
			pokemon.moveSlots.find(move => move.pp < move.maxpp);
		if (!moveSlot) return;

		const oldPP = moveSlot.pp;
		const addedPP = pokemon.hasAbility('ripen') ? 20 : 10;
		moveSlot.pp = Math.min(moveSlot.pp + addedPP, moveSlot.maxpp);

		this.add('-activate', pokemon, 'item: Leppa Berry', moveSlot.move, '[consumed]');

		if (moveSlot.pp > oldPP) {
			this.runEvent('RestorePP', pokemon, pokemon, this.effect);
		}
	},
},
crystalshard: {
	name: "Crystal Shard",
	spritenum: 300,
	gen: 3,
	desc: "Changes the holder to a Normal type. After it uses an attacking move, the item is consumed and its original typing returns.",
	shortDesc: "Holder becomes Normal until it uses an attacking move; then the item is consumed.",

	onStart(pokemon) {
		this.effectState.originalTypes = pokemon.types.slice();

		if (pokemon.setType('Normal')) {
			this.add('-start', pokemon, 'typechange', 'Normal', '[from] item: Crystal Shard');
		}
	},

	onSourceAfterMoveSecondary(target, source, move) {
		if (!source || !move || move.category === 'Status') return;

		const originalTypes = this.effectState.originalTypes;
		if (!originalTypes) return;

		if (source.setType(originalTypes)) {
			this.add('-end', source, 'typechange');
		}
		source.useItem();
	},
},

	mysteriousshard: {
	name: "Mysterious Shard",
	spritenum: 652, 
	gen: 3,
	desc: "Blocks one damaging move from a Pokémon-ex, then is consumed. If held by a Pokémon-ex, it is consumed at the end of the turn.",
	shortDesc: "Blocks one damaging move from a Pokémon-ex, consumed if held by a Pokémon-ex.",
	onTryHit(target, source, move) {
		if (
			!source ||
			!move ||
			move.category === 'Status' ||
			!isPokemonEx(source)
		) return;

		this.add('-activate', target, 'item: Mysterious Shard');
		target.useItem();
		return null;
	},
	onResidual(pokemon) {
		if (isPokemonEx(pokemon)) pokemon.useItem();
	},
},
	memoryberry: {
	name: "Memory Berry",
	spritenum: 71,
	gen: 3,
	desc: "At 25% HP or less, uses a random damaging move the holder learns by leveling up in Gen 3 or currently knows, then consumes itself.",
	shortDesc: "At 25% HP or less, uses a random eligible attack.",
	onUpdate(pokemon) {
		if (pokemon.hp <= pokemon.maxhp / 4) pokemon.eatItem();
	},
	onEat(pokemon) {
		const eligibleMoves = new Set<string>();

		for (const learnsetData of this.dex.species.getFullLearnset(pokemon.species.id)) {
			for (const [moveid, sources] of Object.entries(learnsetData.learnset)) {
				if (sources.some(source => source.startsWith('3L'))) {
					eligibleMoves.add(moveid);
				}
			}
		}

		for (const slot of pokemon.moveSlots) {
			eligibleMoves.add(slot.id);
		}

		const attacks = [...eligibleMoves].filter(moveid => {
			const move = this.dex.moves.get(moveid);
			return move.exists && move.category !== 'Status';
		});
		if (!attacks.length) return;

		const move = this.sample(attacks);
		this.add('-activate', pokemon, 'item: Memory Berry');
		this.actions.useMove(move, pokemon);
	},
},
cessationcrystal: {
	name: "Cessation Crystal",
	spritenum: 180,
	gen: 3,
	desc: "While the holder is on the field, all Pokémon on the field have their abilities suppressed.",
	shortDesc: "Suppresses all active Pokémon's abilities.",
},

holonfield: {
		name: "Holon Field",
		spritenum: 60,
		gen: 3,
		desc: "Everyone's Normal-type moves become Steel-type moves.",
		shortDesc: "Everyone's Normal-type moves become Steel-type moves.",
		onStart(pokemon) {
		pokemon.addVolatile('holonfield');
	},

	condition: {
		onModifyMove(move) {
			if (move.type === 'Normal') {
				move.type = 'Steel';
			}
		},
	},
	
	},
darkball: {
		name: "Dark Ball",
		spritenum: 224,
		gen: 3,
		onBasePower(basePower, pokemon, target, move) {
		if (move.category !== 'Status') {
			return this.chainModify([11, 10]);
		}
	},
	onResidual(pokemon) {
		if (!pokemon.hasType('Dark')) {
			this.damage(pokemon.maxhp / 16, pokemon);
		}
	},

	},
	steelbox: {
		name: "Steel Box",
		spritenum: 286,
		gen: 3,
		onBasePower(basePower, pokemon, target, move) {
		if (move.category !== 'Status') {
			return this.chainModify([11, 10]);
		}
	},
	onResidual(pokemon) {
		if (!pokemon.hasType('Steel')) {
			this.damage(pokemon.maxhp / 16, pokemon);
		}
	},
	},
	

	embershard: {
		name: "Ember Shard",
		spritenum: 142,
		gen: 3,
		
	onEffectiveness(typeMod, target, type, move) {
		if (!target || isPokemonEx(target)) return;
		if (!target || move.category === 'Status' || typeMod <= 0) return;

		const hasUsableFireMove = target.moveSlots.some(slot =>
			slot.pp > 0 && this.dex.moves.get(slot.id).type === 'Fire'
		);
		if (hasUsableFireMove) return 0;
	},

	
	onModifyMove(move, pokemon, target) {
		if (!pokemon || isPokemonEx(pokemon)) return;
		if (move.type !== 'Fighting' || move.category === 'Status') return;

		const hasUsableFightingMove = pokemon.moveSlots.some(slot =>
			slot.pp > 0 && this.dex.moves.get(slot.id).type === 'Fighting'
		);
		if (hasUsableFightingMove) move.ignoreImmunity = true;
	},



	onBasePower(basePower, user, target, move) {
		if (!user || !target || isPokemonEx(user)) return;
		if (!target || move.type !== 'Fighting' || move.category === 'Status') return;

		const hasUsableFightingMove = user.moveSlots.some(slot =>
			slot.pp > 0 && this.dex.moves.get(slot.id).type === 'Fighting'
		);
		if (!hasUsableFightingMove) return;

		const typeMod = target.getMoveHitData(move).typeMod;
		if (typeMod < 0) return this.chainModify(2 ** -typeMod);
	},
},
	voltshard: {
		name: "Volt Shard",
		spritenum: 492,
		gen: 3,
		onSetStatus(status, target) {
	if (isPokemonEx(target)) return;
	const hasGrassPP = target.moveSlots.some(slot =>
		slot.pp > 0 && this.dex.moves.get(slot.id).type === 'Grass'
	);
	if (hasGrassPP) return false;
},

onSourceModifyDamage(damage, target, source) {
	if (isPokemonEx(target)) return;
	if (!isPokemonEx(source)) return;

	const hasElectricPP = target.moveSlots.some(slot =>
		slot.pp > 0 && this.dex.moves.get(slot.id).type === 'Electric'
	);
	if (hasElectricPP) {
		return this.chainModify(0.9);
	}
},
		
},
	waveshard: {
		name: "Wave Shard",
		spritenum: 529,
		gen: 3,
		desc: "Holder has a Water move >= 1 PP, block secondary effects from moves that hit it. If the holder has a Psychic move >= 1 PP, Can't be trapped in.",
		shortDesc: "Holder has a Water move >= 1 PP, block secondary effects from moves that hit it. If the holder has a Psychic move >= 1 PP, Can't be trapped in.",
		
	onModifySecondaries(secondaries, target, source, move) {
		if (!target || isPokemonEx(target)) return;
		if (move.type !== 'Water' || move.category === 'Status') return;

		const hasWaterMoveWithPP = target.moveSlots.some(slot =>
			slot.pp > 0 && this.dex.moves.get(slot.id).type === 'Water'
		);
		if (hasWaterMoveWithPP) {
			return secondaries.filter(effect => !!effect.self);
		}
	},

	onTrapPokemonPriority: -10,
	onTrapPokemon(pokemon) {
		if (isPokemonEx(pokemon)) return;
		const hasPsychicMoveWithPP = pokemon.moveSlots.some(slot =>
			slot.pp > 0 && this.dex.moves.get(slot.id).type === 'Psychic'
		);
		if (hasPsychicMoveWithPP) pokemon.trapped = false;
	},

	onMaybeTrapPokemonPriority: -10,
	onMaybeTrapPokemon(pokemon) {
		if (isPokemonEx(pokemon)) return;
		const hasPsychicMoveWithPP = pokemon.moveSlots.some(slot =>
			slot.pp > 0 && this.dex.moves.get(slot.id).type === 'Psychic'
		);
		if (hasPsychicMoveWithPP) pokemon.maybeTrapped = false;
	},
	},
bufferpiece: {
		name: "Buffer Piece",
		gen: 3,
		spritenum: 747,
		desc: "If holder is hit by a move that would KO it, the holder survives with 1/8 max HP. Single use.",
		shortDesc: "Would KO, survives with 1/8 max HP. Single use.",
		onDamage: undefined, // no inherit
		onTryHit(target, source, move) {
			if (target !== source && target.hp === target.maxhp) {
				target.addVolatile('bufferpiece');
			}
		},
		condition: {
			duration: 1,
			onDamage(damage, target, source, effect) {
				if (effect && effect.effectType === 'Move' && damage >= target.hp) {
					this.effectState.activated = true;
					return target.hp - Math.max(1, Math.floor(target.maxhp / 8));							
				}
			},
			onAfterMoveSecondary(target) {
				if (this.effectState.activated) target.useItem();
				target.removeVolatile('bufferpiece');
			},
		},
	},
	


strengthcharm: {
        name: "Strength Charm",
        gen: 3,
        shortDesc: "Raises a Pokémon's Attack and Special Attack by 10%.",

        onModifyAtk(atk, user, target, move) {
          
                return this.chainModify(1.1);
},

        onModifySpA(spa, user, target, move) {
            
                return this.chainModify(1.1);
            
        },
    },

	thickclub: {
		inherit: true,
		name: "Thick Club",
		gen: 3,
		itemUser: ["Marowak", "Cubone","Marowakdelta"],
		desc: "Holder's Attack is doubled.",
		shortDesc: "Holder's Attack is doubled.",
		
		onModifyAtk(atk, user, target, move) {
           if (user.species.baseSpecies === 'Marowak' || user.species.baseSpecies === 'Cubone' ) {
                return this.chainModify(2.0);
	}

},



},

}
