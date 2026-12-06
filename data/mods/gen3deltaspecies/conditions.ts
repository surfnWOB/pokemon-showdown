
import type {Battle} from '../../../sim/battle';
import type {Pokemon} from '../../../sim/pokemon';

export function triggerDeltaMoon(
	battle: Battle,
	ppRecipient: Pokemon,
	activePokemon: Pokemon
) {
	const holder = ppRecipient.side.foe.active.find(pokemon =>
		pokemon.hasAbility('deltamoon')
	);
	if (!holder || activePokemon.fainted || !activePokemon.isActive) return;

	battle.damage(
		activePokemon.maxhp / 16,
		activePokemon,
		holder,
		battle.dex.abilities.get('deltamoon')
	);
}

export const Conditions: import('../../../sim/dex-conditions').ModdedConditionDataTable = {
	abilityimprison: {
		name: "Imprison",
		onStart(target) {
			this.add('-start', target, 'ability: Imprison');
			this.add('-endability', target);
			this.singleEvent('End', target.getAbility(), target.abilityState, target, target, 'abilityimprison');

			for (const id of Object.keys(target.volatiles)) {
				if (id.startsWith('ability:')) target.removeVolatile(id);
			}
		},
	},
};


