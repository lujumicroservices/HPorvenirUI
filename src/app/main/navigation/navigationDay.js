/* eslint-disable react-hooks/exhaustive-deps */
import React, { useCallback, useEffect, useRef, forwardRef, useImperativeHandle, useState } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Button from '@material-ui/core/Button';
import Dialog from '@material-ui/core/Dialog';
import DialogContent from '@material-ui/core/DialogContent';
import IconButton from '@material-ui/core/IconButton';
import Tooltip from '@material-ui/core/Tooltip';
import Hidden from '@material-ui/core/Hidden';
import Icon from '@material-ui/core/Icon';
import Typography from '@material-ui/core/Typography';
import CircularProgress from '@material-ui/core/CircularProgress';
import Divider from '@material-ui/core/Divider';
import Alert from '@material-ui/lab/Alert';
import { Document, Page } from 'react-pdf';
import clsx from 'clsx';
import navigationService from 'app/services/navigationService';

function SectionThumb({ page, index, isActive, onSelect, classes }) {
	const [imageError, setImageError] = useState(false);

	return (
		<div
			role="button"
			tabIndex={0}
			className={clsx(classes.pageThumb, isActive && classes.pageThumbActive)}
			onClick={() => onSelect(index)}
			onKeyPress={e => e.key === 'Enter' && onSelect(index)}
		>
			{!imageError ? (
				<img
					className={classes.pageThumbImage}
					src={page}
					alt={`Sección ${index + 1}`}
					onError={() => setImageError(true)}
				/>
			) : (
				<div className={classes.pageThumbFallback}>
					<Icon>article</Icon>
					<Typography variant="caption">Sección {index + 1}</Typography>
				</div>
			)}
			<span className={clsx(classes.pageBadge, !isActive && classes.pageBadgeInactive)}>{index + 1}</span>
		</div>
	);
}

const useStyles = makeStyles(theme => ({
	dialogPaper: {
		backgroundColor: theme.palette.background.default
	},
	viewerLayout: {
		display: 'flex',
		flexDirection: 'column',
		height: '100vh',
		overflow: 'hidden'
	},
	toolbar: {
		display: 'flex',
		alignItems: 'center',
		gap: theme.spacing(2),
		minHeight: 64,
		padding: theme.spacing(1, 2),
		backgroundColor: theme.palette.primary.main,
		color: theme.palette.primary.contrastText,
		boxShadow: theme.shadows[2],
		flexShrink: 0
	},
	toolbarClose: {
		color: theme.palette.primary.contrastText
	},
	toolbarCenter: {
		flex: 1,
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		minWidth: 0,
		textAlign: 'center'
	},
	toolbarDate: {
		fontWeight: 600,
		fontSize: '1.5rem',
		lineHeight: 1.3,
		letterSpacing: '0.02em',
		textTransform: 'capitalize',
		[theme.breakpoints.down('sm')]: {
			fontSize: '1.2rem'
		}
	},
	toolbarMeta: {
		opacity: 0.9,
		fontSize: '1.1rem',
		marginTop: theme.spacing(0.5)
	},
	toolbarActions: {
		display: 'flex',
		alignItems: 'center',
		gap: theme.spacing(0.5),
		backgroundColor: 'rgba(255, 255, 255, 0.14)',
		borderRadius: 28,
		padding: theme.spacing(0.5, 1)
	},
	toolbarIconButton: {
		color: theme.palette.primary.contrastText,
		'&:hover': {
			backgroundColor: 'rgba(255, 255, 255, 0.18)'
		},
		'&.Mui-disabled': {
			color: 'rgba(255, 255, 255, 0.35)'
		}
	},
	viewerBody: {
		display: 'flex',
		flex: 1,
		minHeight: 0,
		overflow: 'hidden'
	},
	pageRail: {
		width: 132,
		flexShrink: 0,
		overflowY: 'auto',
		padding: theme.spacing(2, 1.5),
		backgroundColor: theme.palette.background.paper,
		borderRight: `1px solid ${theme.palette.divider}`,
		display: 'flex',
		flexDirection: 'column',
		gap: theme.spacing(1.5)
	},
	pageRailLabel: {
		fontSize: '1rem',
		fontWeight: 600,
		color: theme.palette.text.secondary,
		textAlign: 'center',
		textTransform: 'uppercase',
		letterSpacing: '0.08em',
		marginBottom: theme.spacing(0.5)
	},
	pageThumb: {
		position: 'relative',
		border: `2px solid transparent`,
		borderRadius: 8,
		padding: theme.spacing(0.5),
		cursor: 'pointer',
		transition: theme.transitions.create(['border-color', 'box-shadow', 'transform'], {
			duration: theme.transitions.duration.short
		}),
		backgroundColor: theme.palette.background.default,
		'&:hover': {
			borderColor: theme.palette.primary.light,
			transform: 'translateY(-1px)'
		}
	},
	pageThumbActive: {
		borderColor: theme.palette.primary.main,
		boxShadow: `0 4px 14px ${theme.palette.primary.main}33`,
		backgroundColor: '#fff'
	},
	pageThumbImage: {
		width: '100%',
		height: 'auto',
		display: 'block',
		borderRadius: 4,
		objectFit: 'cover'
	},
	pageThumbFallback: {
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		gap: theme.spacing(0.5),
		minHeight: 96,
		color: theme.palette.text.secondary,
		backgroundColor: theme.palette.background.default,
		borderRadius: 4,
		textAlign: 'center',
		padding: theme.spacing(1)
	},
	accessAlert: {
		margin: theme.spacing(1, 2, 0)
	},
	pageBadge: {
		position: 'absolute',
		bottom: 6,
		right: 6,
		minWidth: 22,
		height: 22,
		borderRadius: 11,
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		fontSize: '1rem',
		fontWeight: 700,
		backgroundColor: theme.palette.primary.main,
		color: theme.palette.primary.contrastText
	},
	pageBadgeInactive: {
		backgroundColor: theme.palette.text.secondary
	},
	viewerCanvas: {
		flex: 1,
		overflow: 'auto',
		backgroundColor: '#E8EEF3',
		cursor: 'grab',
		'&:active': {
			cursor: 'grabbing'
		}
	},
	viewerInner: {
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'flex-start',
		minHeight: '100%',
		padding: theme.spacing(3)
	},
	documentFrame: {
		backgroundColor: '#fff',
		borderRadius: 6,
		boxShadow: '0 12px 40px rgba(0, 114, 188, 0.18)',
		padding: theme.spacing(2),
		maxWidth: '100%'
	},
	loadingState: {
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		minHeight: 320,
		gap: theme.spacing(2),
		color: theme.palette.text.secondary
	},
	mobilePageNav: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		gap: theme.spacing(1),
		padding: theme.spacing(1.5),
		backgroundColor: theme.palette.background.paper,
		borderTop: `1px solid ${theme.palette.divider}`
	},
	mobilePageDot: {
		minWidth: 36,
		height: 36,
		borderRadius: 18,
		fontWeight: 600
	},
	mobilePageDotActive: {
		backgroundColor: theme.palette.primary.main,
		color: theme.palette.primary.contrastText
	},
	dialogContent: {
		padding: '0 !important',
		overflow: 'hidden',
		flex: 1,
		display: 'flex',
		flexDirection: 'column'
	}
}));

function formatViewerDate(date) {
	if (!date) return '';

	const dayName = navigationService.getDayString(date.getDay());
	const monthName = navigationService.getMonthString(date.getMonth());

	return `${dayName}, ${date.getDate()} de ${monthName} de ${date.getFullYear()}`;
}

function DialogDayViewer(props, ref) {
	const componentRef = useRef();
	const classes = useStyles();

	const [openDialog, setOpenDialog] = useState(false);
	const [selectedDate, setDate] = useState(null);
	const [dayInfo, setDayInfo] = useState(null);
	const [selectedPage, setSelectedPage] = useState(0);
	const [scale, setScale] = useState(1);
	const [fileData, setFileData] = useState(null);
	const [loadingPDF, setLoadingPDF] = useState(false);
	const [isScrolling, setIsScrolling] = useState(false);
	const [clientX, setClientX] = useState(0);
	const [scrollX, setScrollX] = useState(0);
	const [clientY, setClientY] = useState(0);
	const [scrollY, setScrollY] = useState(0);
	const [shareKeyExpired, setShareKeyExpired] = useState(false);

	useEffect(() => {
		loadFileInfo();
	}, [selectedPage, dayInfo]);

	useImperativeHandle(
		ref,
		() => ({
			handleOpenDialog(year, month, day) {
				setFileData(null);
				setSelectedPage(0);
				setScale(1);
				setDate(new Date(year, month - 1, day));
				loadDayInfo(year, month, day);
				setOpenDialog(true);
			}
		}),
		[]
	);

	function loadFileInfo() {
		if (!dayInfo) return;

		setLoadingPDF(true);
		navigationService
			.loadPage(dayInfo.pages[selectedPage])
			.then(data => {
				setFileData(data.data);
			})
			.finally(() => {
				setLoadingPDF(false);
			});
	}

	function applyDayInfo(days) {
		const expired = navigationService.isShareKeyExpired(days.shareKey);
		setShareKeyExpired(expired);

		const mapped = {
			...days,
			thumb: days.thumb.map(dayi => `${days.urlPrefix}/${days.container}/${dayi}${days.shareKey}`)
		};
		setDayInfo(mapped);
	}

	function loadDayInfo(year, month, day, forceRefresh = false) {
		navigationService.loadDay(year, month, day, forceRefresh).then(days => {
			if (navigationService.isShareKeyExpired(days.shareKey) && !forceRefresh) {
				navigationService.clearDayCache(year, month, day);
				loadDayInfo(year, month, day, true);
				return;
			}

			applyDayInfo(days);
		});
	}

	const handleRefreshAccess = useCallback(() => {
		if (!selectedDate) return;
		navigationService.clearDayCache(
			selectedDate.getFullYear(),
			selectedDate.getMonth() + 1,
			selectedDate.getDate()
		);
		loadDayInfo(selectedDate.getFullYear(), selectedDate.getMonth() + 1, selectedDate.getDate(), true);
	}, [selectedDate]);

	const handleCloseDialog = () => {
		setOpenDialog(false);
	};

	const onSelectPage = page => {
		handleZoomReset();
		setSelectedPage(page);
	};

	const handleZoomIn = () => {
		setScale(current => Math.min(current + 0.25, 3));
	};

	const handleZoomOut = () => {
		setScale(current => Math.max(current - 0.25, 0.5));
	};

	const handleZoomReset = () => {
		setScale(1);
	};

	const handleDownloadButton = () => {
		navigationService.downloadPage(dayInfo.pages[selectedPage]);
	};

	const onMouseout = () => {
		setIsScrolling(false);
	};

	const onMouseDown = e => {
		setIsScrolling(true);
		setClientX(e.clientX);
		setClientY(e.clientY);
	};

	const onMouseUp = () => {
		setIsScrolling(false);
	};

	const onMouseMove = e => {
		if (!isScrolling || !componentRef.current) return;

		if (
			scrollX + (e.clientX - clientX) * -1 > 0 &&
			scrollX + (e.clientX - clientX) * -1 < componentRef.current.scrollWidth
		) {
			componentRef.current.scrollLeft = scrollX + (e.clientX - clientX) * -1;
			setScrollX(scrollX + (e.clientX - clientX) * -1);
			setClientX(e.clientX);
		} else {
			setScrollX(componentRef.current.scrollLeft);
		}

		if (
			scrollY + (e.clientY - clientY) * -1 > 0 &&
			scrollY + (e.clientY - clientY) * -1 < componentRef.current.scrollHeight
		) {
			componentRef.current.scrollTop = scrollY + (e.clientY - clientY) * -1;
			setScrollY(scrollY + (e.clientY - clientY) * -1);
			setClientY(e.clientY);
		} else {
			setScrollY(componentRef.current.scrollTop);
		}
	};

	const totalPages = dayInfo?.thumb?.length || 0;

	const renderToolbarAction = (title, icon, onClick, disabled = false) => (
		<Tooltip title={title} arrow>
			<span>
				<IconButton
					className={classes.toolbarIconButton}
					onClick={onClick}
					disabled={disabled}
					aria-label={title}
				>
					<Icon>{icon}</Icon>
				</IconButton>
			</span>
		</Tooltip>
	);

	return (
		<Dialog
			fullScreen
			open={openDialog}
			onClose={handleCloseDialog}
			classes={{ paper: classes.dialogPaper }}
			aria-labelledby="hemeroteca-viewer"
		>
			<div className={classes.viewerLayout}>
				<header className={classes.toolbar}>
					<Tooltip title="Cerrar" arrow>
						<IconButton
							className={classes.toolbarClose}
							onClick={handleCloseDialog}
							aria-label="cerrar visor"
							edge="start"
						>
							<Icon>close</Icon>
						</IconButton>
					</Tooltip>

					<div className={classes.toolbarCenter}>
						{dayInfo && (
							<>
								<Typography className={classes.toolbarDate} component="h1">
									{formatViewerDate(selectedDate)}
								</Typography>
								<Typography className={classes.toolbarMeta}>
									Página {selectedPage + 1} de {totalPages}
								</Typography>
							</>
						)}
					</div>

					<div className={classes.toolbarActions}>
						{renderToolbarAction('Página anterior', 'navigate_before', () => onSelectPage(selectedPage - 1), selectedPage <= 0)}
						<Divider orientation="vertical" flexItem style={{ backgroundColor: 'rgba(255,255,255,0.25)', margin: '8px 0' }} />
						{renderToolbarAction('Acercar', 'zoom_in', handleZoomIn, scale >= 3)}
						{renderToolbarAction('Alejar', 'zoom_out', handleZoomOut, scale <= 0.5)}
						{renderToolbarAction('Ajustar vista', 'zoom_out_map', handleZoomReset)}
						{renderToolbarAction('Descargar', 'get_app', handleDownloadButton)}
						<Divider orientation="vertical" flexItem style={{ backgroundColor: 'rgba(255,255,255,0.25)', margin: '8px 0' }} />
						{renderToolbarAction(
							'Página siguiente',
							'navigate_next',
							() => onSelectPage(selectedPage + 1),
							!dayInfo || selectedPage >= totalPages - 1
						)}
					</div>
				</header>

				<DialogContent className={classes.dialogContent}>
					{shareKeyExpired && (
						<Alert
							severity="warning"
							className={classes.accessAlert}
							action={
								<Button color="inherit" size="small" onClick={handleRefreshAccess}>
									Reintentar
								</Button>
							}
						>
							Las miniaturas no están disponibles: el token de acceso a Azure Blob Storage (SAS)
							expiró. El backend debe generar un nuevo shareKey.
						</Alert>
					)}
					<div className={classes.viewerBody}>
						<Hidden smDown>
							<aside className={classes.pageRail}>
								<Typography className={classes.pageRailLabel}>Secciones</Typography>
								{dayInfo &&
									dayInfo.thumb.map((page, i) => (
										<SectionThumb
											key={i}
											page={page}
											index={i}
											isActive={i === selectedPage}
											onSelect={onSelectPage}
											classes={classes}
										/>
									))}
							</aside>
						</Hidden>

						<div
							role="presentation"
							className={classes.viewerCanvas}
							onMouseDown={onMouseDown}
							onMouseUp={onMouseUp}
							onMouseMove={onMouseMove}
							onMouseOut={onMouseout}
							onBlur={onMouseout}
							ref={componentRef}
						>
							<div className={classes.viewerInner}>
								{dayInfo && (
									<div className={classes.documentFrame}>
										{loadingPDF || !fileData ? (
											<div className={classes.loadingState}>
												<CircularProgress color="primary" size={40} />
												<Typography variant="body2">Cargando edición...</Typography>
											</div>
										) : (
											<Document
												file={fileData}
												onLoadError={error => {
													console.log(error);
												}}
											>
												<Page scale={scale} pageNumber={1} />
											</Document>
										)}
									</div>
								)}
							</div>
						</div>
					</div>

					<Hidden mdUp>
						{dayInfo && totalPages > 0 && (
							<div className={classes.mobilePageNav}>
								{dayInfo.thumb.map((_, i) => (
									<Button
										key={i}
										size="small"
										variant={i === selectedPage ? 'contained' : 'outlined'}
										color="primary"
										className={clsx(
											classes.mobilePageDot,
											i === selectedPage && classes.mobilePageDotActive
										)}
										onClick={() => onSelectPage(i)}
									>
										{i + 1}
									</Button>
								))}
							</div>
						)}
					</Hidden>
				</DialogContent>
			</div>
		</Dialog>
	);
}

export default forwardRef(DialogDayViewer);
