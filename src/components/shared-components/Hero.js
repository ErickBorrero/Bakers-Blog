import { Box, Button, Typography, makeStyles } from '@material-ui/core'
import { Link } from 'react-router-dom'
import heroImg from '../../assets/images/hero.jpg'

const useStyles = makeStyles((theme) => ({
	hero: {
		height: '580px',
		backgroundImage: `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url(${heroImg})`,
		backgroundPosition: 'center',
		backgroundRepeat: 'no-repeat',
		backgroundSize: 'cover',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
	},
	overlay: {
		textAlign: 'center',
		color: '#fff',
		padding: theme.spacing(0, 3),
		maxWidth: 700,
	},
	title: {
		fontFamily: 'Lato, sans-serif',
		fontWeight: 900,
		fontSize: '3rem',
		marginBottom: theme.spacing(2),
		[theme.breakpoints.down('sm')]: {
			fontSize: '2rem',
		},
	},
	subtitle: {
		fontSize: '1.2rem',
		marginBottom: theme.spacing(4),
		opacity: 0.9,
		[theme.breakpoints.down('sm')]: {
			fontSize: '1rem',
		},
	},
	ctaButton: {
		backgroundColor: theme.palette.primary.main,
		color: '#000',
		padding: theme.spacing(1.5, 4),
		borderRadius: 30,
		fontWeight: 700,
		'&:hover': {
			backgroundColor: '#8ef7d8',
		},
	},
}))

const Hero = () => {
	const classes = useStyles()

	return (
		<Box className={classes.hero}>
			<Box className={classes.overlay}>
				<Typography className={classes.title}>Bake Something Beautiful</Typography>
				<Typography className={classes.subtitle}>Recipes, tips, and stories from our kitchen to yours. Discover the joy of baking — one recipe at a time.</Typography>
				<Button component={Link} to='/blog' className={classes.ctaButton} variant='contained' disableElevation>
					Browse Recipes
				</Button>
			</Box>
		</Box>
	)
}

export default Hero
