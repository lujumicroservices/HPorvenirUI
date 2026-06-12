import Avatar from '@material-ui/core/Avatar';
import Button from '@material-ui/core/Button';
import Icon from '@material-ui/core/Icon';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';
import MenuItem from '@material-ui/core/MenuItem';
import Popover from '@material-ui/core/Popover';
import Typography from '@material-ui/core/Typography';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { logoutUser } from 'app/auth/store/userSlice';

function getDisplayName(user) {
	return user?.data?.displayName || user?.userName || user?.email || 'Usuario';
}

function getInitial(user) {
	const name = getDisplayName(user);
	return name.charAt(0).toUpperCase();
}

function getRoleLabel(user) {
	if (!user?.role || user.role.length === 0) {
		return 'Invitado';
	}

	return Array.isArray(user.role) ? user.role.join(', ') : String(user.role);
}

function UserMenu(props) {
	const dispatch = useDispatch();
	const user = useSelector(({ auth }) => auth.user);
	const isGuest = !user?.role || user.role.length === 0;
	const displayName = getDisplayName(user);

	const [userMenu, setUserMenu] = useState(null);

	const userMenuClick = event => {
		setUserMenu(event.currentTarget);
	};

	const userMenuClose = () => {
		setUserMenu(null);
	};

	return (
		<>
			<Button className="min-h-40 min-w-40 px-0 md:px-16 py-0 md:py-6" onClick={userMenuClick}>
				<div className="hidden md:flex flex-col mx-4 items-end">
					<Typography component="span" className="font-semibold flex">
						{displayName}
					</Typography>
					<Typography className="text-11 font-medium capitalize" color="textSecondary">
						{getRoleLabel(user)}
					</Typography>
				</div>

				{user?.data?.photoURL ? (
					<Avatar className="md:mx-4" alt="user photo" src={user.data.photoURL} />
				) : (
					<Avatar className="md:mx-4">{getInitial(user)}</Avatar>
				)}
			</Button>

			<Popover
				open={Boolean(userMenu)}
				anchorEl={userMenu}
				onClose={userMenuClose}
				anchorOrigin={{
					vertical: 'bottom',
					horizontal: 'center'
				}}
				transformOrigin={{
					vertical: 'top',
					horizontal: 'center'
				}}
				classes={{
					paper: 'py-8'
				}}
			>
				{isGuest ? (
					<MenuItem component={Link} to="/login" role="button" onClick={userMenuClose}>
						<ListItemIcon className="min-w-40">
							<Icon>lock</Icon>
						</ListItemIcon>
						<ListItemText primary="Iniciar sesión" />
					</MenuItem>
				) : (
					<>
						<MenuItem component={Link} to="/tarifas" onClick={userMenuClose} role="button">
							<ListItemIcon className="min-w-40">
								<Icon>payments</Icon>
							</ListItemIcon>
							<ListItemText primary="Tarifas" />
						</MenuItem>
						<MenuItem
							onClick={() => {
								dispatch(logoutUser());
								userMenuClose();
							}}
						>
							<ListItemIcon className="min-w-40">
								<Icon>exit_to_app</Icon>
							</ListItemIcon>
							<ListItemText primary="Cerrar sesión" />
						</MenuItem>
					</>
				)}
			</Popover>
		</>
	);
}

export default UserMenu;
