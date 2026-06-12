import AppBar from '@material-ui/core/AppBar';
import { makeStyles } from '@material-ui/core/styles';
import Typography from '@material-ui/core/Typography';
import clsx from 'clsx';
import { useSelector } from 'react-redux';

const useStyles = makeStyles(theme => ({
	root: {
		backgroundColor: theme.palette.primary.main,
		color: theme.palette.primary.contrastText
	},
	label: {
		opacity: 0.85,
		fontSize: '1.1rem',
		textTransform: 'uppercase',
		letterSpacing: '0.04em'
	},
	username: {
		fontSize: '1.4rem',
		fontWeight: 600
	}
}));

function getUserName(user) {
	return user?.data?.displayName || user?.userName || user?.email || 'Usuario';
}

function UserNavbarHeader(props) {
	const user = useSelector(({ auth }) => auth.user);
	const classes = useStyles();

	return (
		<AppBar
			position="static"
			elevation={0}
			classes={{ root: classes.root }}
			className={clsx('user relative flex flex-col items-start justify-center px-16 py-12 mx-12 mb-8 rounded-8 z-0')}
		>
			<Typography className={clsx(classes.label, 'mb-4')} color="inherit">
				Usuario
			</Typography>
			<Typography className={classes.username} color="inherit">
				{getUserName(user)}
			</Typography>
		</AppBar>
	);
}

export default UserNavbarHeader;
