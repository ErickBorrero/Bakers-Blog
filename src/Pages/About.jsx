import React from 'react'
import { Container, Typography, Box, makeStyles } from '@material-ui/core'
import NavBar from '../components/shared-components/NavBar'

const useStyles = makeStyles((theme) => ({
	root: {
		paddingTop: theme.spacing(10),
		paddingBottom: theme.spacing(10),
	},
	title: {
		fontFamily: 'Lato, sans-serif',
		fontWeight: 900,
		marginBottom: theme.spacing(1),
	},
	divider: {
		width: 60,
		height: 4,
		backgroundColor: theme.palette.primary.main,
		marginTop: theme.spacing(1),
		marginBottom: theme.spacing(4),
	},
	body: {
		fontSize: '1.1rem',
		lineHeight: 1.9,
		color: theme.palette.text.secondary,
	},
	image: {
		width: '100%',
		maxWidth: 640,
		borderRadius: 12,
		marginTop: theme.spacing(5),
	},
}))

const About = () => {
	const classes = useStyles()

	return (
		<>
			<NavBar />
			<Container maxWidth='md' className={classes.root}>
				<Typography variant='h3' className={classes.title}>
					About Baker&apos;s Blog
				</Typography>
				<div className={classes.divider} />
				<Typography className={classes.body}>
					Welcome to Baker&apos;s Blog — a passion project born in a small home kitchen with a big love for baking. We believe that baking is more than just following a recipe. It&apos;s a
					creative process, a way to share love, and a skill that anyone can learn.
				</Typography>
				<Box mt={3}>
					<Typography className={classes.body}>
						Our mission is simple: make baking approachable and enjoyable for everyone — from the curious beginner to the seasoned pastry chef. Every recipe on this blog has been tested,
						tweaked, and tasted (many times) before it reaches you.
					</Typography>
				</Box>
				<Box mt={3}>
					<Typography className={classes.body}>
						Whether you&apos;re here to nail your first sourdough, learn the art of laminated dough, or just find a reliable chocolate chip cookie, you&apos;re in the right place. Pull up
						a chair, preheat your oven, and let&apos;s bake something beautiful.
					</Typography>
				</Box>
				<img src='https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900' alt='baker at work' className={classes.image} />
			</Container>
		</>
	)
}

export default About
