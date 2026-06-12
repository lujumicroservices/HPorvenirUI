import AppBar from '@material-ui/core/AppBar';
import { ThemeProvider, makeStyles } from '@material-ui/core/styles';
import Toolbar from '@material-ui/core/Toolbar';
import Typography from '@material-ui/core/Typography';
import clsx from 'clsx';
import { memo } from 'react';
import { useSelector } from 'react-redux';
import { selectFooterTheme } from 'app/store/fuse/settingsSlice';

const useStyles = makeStyles(theme => ({
	root: {
		backgroundColor: theme.palette.primary.dark,
		color: theme.palette.primary.contrastText
	},
	link: {
		color: theme.palette.primary.contrastText,
		marginRight: theme.spacing(3),
		textDecoration: 'none',
		'&:hover': {
			textDecoration: 'underline'
		}
	}
}));

function FooterLayout1(props) {
	const footerTheme = useSelector(selectFooterTheme);
	const classes = useStyles();

	return (
		<ThemeProvider theme={footerTheme}>
			<AppBar
				id="fuse-footer"
				className={clsx(classes.root, 'relative z-20', props.className)}
				color="default"
				elevation={0}
			>
				<Toolbar className="min-h-48 md:min-h-64 px-8 sm:px-12 py-0 flex items-center overflow-x-auto">
					<Typography variant="body2" color="inherit">
						<a
							className={classes.link}
							href="http://www.elporvenir.mx"
							target="_blank"
							rel="noopener noreferrer"
						>
							www.elporvenir.mx
						</a>
						Todos los Derechos Reservados. Copyright © 2005. México
					</Typography>
				</Toolbar>
			</AppBar>
		</ThemeProvider>
	);
}

export default memo(FooterLayout1);
