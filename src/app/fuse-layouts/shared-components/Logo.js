import { makeStyles } from '@material-ui/core/styles';
import Typography from '@material-ui/core/Typography';
import clsx from 'clsx';
import { useState } from 'react';

const useStyles = makeStyles(theme => ({
	root: {
		'& .logo-icon': {
			transition: theme.transitions.create(['width', 'height'], {
				duration: theme.transitions.duration.shortest,
				easing: theme.transitions.easing.easeInOut
			})
		},
		'& .logo-text': {
			transition: theme.transitions.create('opacity', {
				duration: theme.transitions.duration.shortest,
				easing: theme.transitions.easing.easeInOut
			}),
			color: theme.palette.primary.main,
			lineHeight: 1.2
		}
	}
}));

function Logo() {
	const classes = useStyles();
	const [logoError, setLogoError] = useState(false);

	return (
		<div className={clsx(classes.root, 'flex items-center')}>
			{!logoError ? (
				<img
					className="logo-icon"
					style={{ height: '50px' }}
					src="assets/images/logos/porvenir_heme.png"
					alt="Hemeroteca El Porvenir"
					onError={() => setLogoError(true)}
				/>
			) : (
				<Typography className="logo-text font-semibold text-14 md:text-16">Hemeroteca El Porvenir</Typography>
			)}
		</div>
	);
}

export default Logo;
