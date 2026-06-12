const settingsConfig = {
	layout: {
		style: 'layout1',
		config: {
			mode: 'container',
			containerWidth: 1570,
			navbar: {
				display: true,
				style: 'style-2',
				folded: false,
				position: 'left'
			},
			toolbar: {
				display: true,
				style: 'fixed'
			},
			footer: {
				display: true,
				style: 'static'
			},
			leftSidePanel: {
				display: false
			},
			rightSidePanel: {
				display: false
			}
		}
	},
	customScrollbars: true,
	direction: 'ltr',
	theme: {
		main: 'porvenir',
		navbar: 'porvenir',
		toolbar: 'porvenir',
		footer: 'porvenir'
	}
};

export default settingsConfig;
