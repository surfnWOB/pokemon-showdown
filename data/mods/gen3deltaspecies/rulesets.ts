export const Rulesets: import('../../../sim/dex-formats').ModdedFormatDataTable = {
	shinyonlydeltas: {
		effectType: 'ValidatorRule',
		name: 'Shiny Only Delta Pokémon',
		onValidateSet(set) {
			const shinyOnly = new Set([
				'charizarddeltadark',
				'gyaradosdeltafire',
				'mewdeltawater'
				
			]);
			const species = this.dex.species.get(set.species);

			if (shinyOnly.has(species.id) && !set.shiny) {
				return [`${species.name} must be shiny.`];
			}
		},
	},
};