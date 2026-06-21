import React from 'react'
import { makeStyles } from '@material-ui/core/styles'
import AppBar from '@material-ui/core/AppBar'
import Toolbar from '@material-ui/core/Toolbar'
import IconButton from '@material-ui/core/IconButton'
import Typography from '@material-ui/core/Typography'
import MenuItem from '@material-ui/core/MenuItem'
import Menu from '@material-ui/core/Menu'
import MoreIcon from '@material-ui/icons/MoreVert'
import Button from '@material-ui/core/Button'
import { Link } from 'react-router-dom'

const useStyles = makeStyles((theme) => ({
	appBar: {
		backgroundColor: theme.palette.primary.main,
		color: '#000',
	},
	grow: {
		flexGrow: 1,
	},
	title: {
		fontFamily: 'Lato, sans-serif',
		fontWeight: 900,
		textDecoration: 'none',
		color: 'inherit',
		marginRight: theme.spacing(3),
	},
	navLinks: {
		display: 'none',
		[theme.breakpoints.up('md')]: {
			display: 'flex',
			alignItems: 'center',
			gap: theme.spacing(0.5),
		},
	},
	navBtn: {
		textTransform: 'none',
		fontWeight: 600,
		color: 'inherit',
	},
	sectionMobile: {
		display: 'flex',
		[theme.breakpoints.up('md')]: {
			display: 'none',
		},
	},
}))

export default function NavBar() {
	const classes = useStyles()
	const [mobileMenuAnchor, setMobileMenuAnchor] = React.useState(null)
	const isMobileMenuOpen = Boolean(mobileMenuAnchor)

	const handleMobileMenuOpen = (event) => setMobileMenuAnchor(event.currentTarget)
	const handleMobileMenuClose = () => setMobileMenuAnchor(null)

	const mobileMenuId = 'mobile-menu'
	const renderMobileMenu = (
		<Menu
			anchorEl={mobileMenuAnchor}
			anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
			id={mobileMenuId}
			keepMounted
			transformOrigin={{ vertical: 'top', horizontal: 'right' }}
			open={isMobileMenuOpen}
			onClose={handleMobileMenuClose}
		>
			<MenuItem component={Link} to='/' onClick={handleMobileMenuClose}>Home</MenuItem>
			<MenuItem component={Link} to='/blog' onClick={handleMobileMenuClose}>Recipes</MenuItem>
			<MenuItem component={Link} to='/about' onClick={handleMobileMenuClose}>About</MenuItem>
			<MenuItem component={Link} to='/contact' onClick={handleMobileMenuClose}>Contact</MenuItem>
		</Menu>
	)

	return (
		<div className={classes.grow}>
			<AppBar className={classes.appBar} position='static' elevation={1}>
				<Toolbar>
					<Typography className={classes.title} variant='h6' noWrap component={Link} to='/'>
						Baker&apos;s Blog
					</Typography>

					<div className={classes.navLinks}>
						<Button className={classes.navBtn} component={Link} to='/blog'>Recipes</Button>
						<Button className={classes.navBtn} component={Link} to='/about'>About</Button>
						<Button className={classes.navBtn} component={Link} to='/contact'>Contact</Button>
					</div>

					<div className={classes.grow} />

					<div className={classes.sectionMobile}>
						<IconButton
							aria-label='open menu'
							aria-controls={mobileMenuId}
							aria-haspopup='true'
							onClick={handleMobileMenuOpen}
							color='inherit'
						>
							<MoreIcon />
						</IconButton>
					</div>
				</Toolbar>
			</AppBar>
			{renderMobileMenu}
		</div>
	)
}

const useStyles = makeStyles((theme) => ({
	appBar: {
		backgroundColor: theme.palette.primary.main,
		color: '#000',
	},
	grow: {
		flexGrow: 1,
	},
	menuButton: {
		marginRight: theme.spacing(2),
		[theme.breakpoints.up('md')]: {
			display: 'none',
		},
	},
	title: {
		fontFamily: 'Lato, sans-serif',
		fontWeight: 900,
		textDecoration: 'none',
		color: 'inherit',
		marginRight: theme.spacing(3),
	},
	navLinks: {
		display: 'none',
		[theme.breakpoints.up('md')]: {
			display: 'flex',
			alignItems: 'center',
			gap: theme.spacing(0.5),
		},
	},
	navBtn: {
		textTransform: 'none',
		fontWeight: 600,
		color: 'inherit',
	},
	loginBtn: {
		textTransform: 'none',
		fontWeight: 700,
		borderRadius: 20,
		border: '2px solid #000',
		padding: theme.spacing(0.4, 2),
		color: 'inherit',
	},
	sectionDesktop: {
		display: 'none',
		[theme.breakpoints.up('md')]: {
			display: 'flex',
			alignItems: 'center',
		},
	},
	sectionMobile: {
		display: 'flex',
		[theme.breakpoints.up('md')]: {
			display: 'none',
		},
	},
}))

export default function PrimarySearchAppBar() {
	const classes = useStyles()
	const dispatch = useDispatch()
	const { user } = useSelector((state) => state.auth)
	const [anchorEl, setAnchorEl] = React.useState(null)
	const [mobileMoreAnchorEl, setMobileMoreAnchorEl] = React.useState(null)

	const isMenuOpen = Boolean(anchorEl)
	const isMobileMenuOpen = Boolean(mobileMoreAnchorEl)

	const handleProfileMenuOpen = (event) => setAnchorEl(event.currentTarget)
	const handleMobileMenuClose = () => setMobileMoreAnchorEl(null)
	const handleMenuClose = () => {
		setAnchorEl(null)
		handleMobileMenuClose()
	}
	const handleMobileMenuOpen = (event) => setMobileMoreAnchorEl(event.currentTarget)
	const handleLogout = () => {
		dispatch(logout())
		handleMenuClose()
	}

	const menuId = 'primary-search-account-menu'
	const renderMenu = (
		<Menu
			anchorEl={anchorEl}
			anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
			id={menuId}
			keepMounted
			transformOrigin={{ vertical: 'top', horizontal: 'right' }}
			open={isMenuOpen}
			onClose={handleMenuClose}
		>
			{user ? (
				<MenuItem onClick={handleLogout}>Sign Out</MenuItem>
			) : (
				<MenuItem component={Link} to='/login' onClick={handleMenuClose}>
					Sign In
				</MenuItem>
			)}
		</Menu>
	)

	const mobileMenuId = 'primary-search-account-menu-mobile'
	const renderMobileMenu = (
		<Menu
			anchorEl={mobileMoreAnchorEl}
			anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
			id={mobileMenuId}
			keepMounted
			transformOrigin={{ vertical: 'top', horizontal: 'right' }}
			open={isMobileMenuOpen}
			onClose={handleMobileMenuClose}
		>
			<MenuItem component={Link} to='/' onClick={handleMobileMenuClose}>
				Home
			</MenuItem>
			<MenuItem component={Link} to='/blog' onClick={handleMobileMenuClose}>
				Recipes
			</MenuItem>
			<MenuItem component={Link} to='/about' onClick={handleMobileMenuClose}>
				About
			</MenuItem>
			<MenuItem component={Link} to='/contact' onClick={handleMobileMenuClose}>
				Contact
			</MenuItem>
			{user ? (
				<MenuItem onClick={handleLogout}>Sign Out</MenuItem>
			) : (
				<MenuItem component={Link} to='/login' onClick={handleMobileMenuClose}>
					Sign In
				</MenuItem>
			)}
		</Menu>
	)

	return (
		<div className={classes.grow}>
			<AppBar className={classes.appBar} position='static' elevation={1}>
				<Toolbar>
					<Typography className={classes.title} variant='h6' noWrap component={Link} to='/'>
						Baker&apos;s Blog
					</Typography>

					<div className={classes.navLinks}>
						<Button className={classes.navBtn} component={Link} to='/blog'>
							Recipes
						</Button>
						<Button className={classes.navBtn} component={Link} to='/about'>
							About
						</Button>
						<Button className={classes.navBtn} component={Link} to='/contact'>
							Contact
						</Button>
					</div>

					<div className={classes.grow} />

					<div className={classes.sectionDesktop}>
						{user ? (
							<IconButton edge='end' aria-label='account of current user' aria-controls={menuId} aria-haspopup='true' onClick={handleProfileMenuOpen} color='inherit'>
								<AccountCircle />
							</IconButton>
						) : (
							<Button component={Link} to='/login' className={classes.loginBtn} variant='outlined'>
								Sign In
							</Button>
						)}
					</div>

					<div className={classes.sectionMobile}>
						<IconButton aria-label='open menu' aria-controls={mobileMenuId} aria-haspopup='true' onClick={handleMobileMenuOpen} color='inherit'>
							<MoreIcon />
						</IconButton>
					</div>

					<IconButton edge='start' className={classes.menuButton} color='inherit' aria-label='open drawer'>
						<MenuIcon />
					</IconButton>
				</Toolbar>
			</AppBar>
			{renderMobileMenu}
			{renderMenu}
		</div>
	)
}
