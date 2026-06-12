import Tarifas from './tarifas';

const TarifasConfig = {
	settings: {
		layout: {
			config: {}
		}
	},
	auth: null,
	routes: [
		{
			path: '/tarifas',
			component: Tarifas
		}
	]
};

export default TarifasConfig;
