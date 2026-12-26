export const Scripts: ModdedBattleScriptsData = {
	inherit: 'gen3',
	gen: 3,

	pokemon: {
		inherit: true,
		getActionSpeed() {
			let speed = this.getStat('spe', false, false);
			const trickRoom = this.battle.ruleTable.has('twisteddimensionmod') ?
				!this.battle.field.getPseudoWeather('trickroom') : this.battle.field.getPseudoWeather('trickroom');
			if (trickRoom) speed = -speed;
			// Gen 3's parent method handles Quick Claw here, not in the item hook.
			return speed;
		},
	},
};
