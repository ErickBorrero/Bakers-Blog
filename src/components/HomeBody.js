import React, { useEffect, useState } from 'react'
import { Container, Typography, Grid, CircularProgress, Button, makeStyles } from '@material-ui/core'
import { Link } from 'react-router-dom'
import { getPosts } from '../services/api'
import PostCard from './shared-components/PostCard'

const MOCK_POSTS = [
	{
		id: '1',
		title: 'Classic Sourdough Bread',
		excerpt: 'Learn how to bake the perfect sourdough loaf from scratch with a homemade starter. Crispy crust, open crumb, and full of flavor.',
		image: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=600',
		date: 'June 12, 2026',
		tags: ['Bread', 'Sourdough'],
	},
	{
		id: '2',
		title: 'Chocolate Lava Cake',
		excerpt: 'A rich, decadent dessert with a molten chocolate center. Perfect for special occasions or whenever you need a chocolate fix.',
		image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600',
		date: 'June 5, 2026',
		tags: ['Dessert', 'Chocolate'],
	},
	{
		id: '3',
		title: 'French Croissants',
		excerpt: 'Master the art of laminated dough with this step-by-step guide to flaky, buttery French croissants.',
		image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600',
		date: 'May 28, 2026',
		tags: ['Pastry', 'French'],
	},
	{
		id: '4',
		title: 'Blueberry Muffins',
		excerpt: 'Moist, tender muffins packed with juicy blueberries and topped with a crunchy sugar crust. Ready in under 30 minutes.',
		image: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=600',
		date: 'May 20, 2026',
		tags: ['Muffins', 'Breakfast'],
	},
	{
		id: '5',
		title: 'Cinnamon Rolls',
		excerpt: 'Soft, pillowy cinnamon rolls with cream cheese frosting. A weekend breakfast treat the whole family will love.',
		image: 'https://images.unsplash.com/photo-1649308401368-a68b77116605?q=80&w=747&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
		date: 'May 15, 2026',
		tags: ['Sweet Rolls', 'Breakfast'],
	},
	{
		id: '6',
		title: 'Lemon Tart',
		excerpt: 'A bright and tangy lemon curd nestled in a buttery shortcrust pastry shell. Light, fresh, and irresistible.',
		image: 'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?w=600',
		date: 'May 8, 2026',
		tags: ['Tart', 'Citrus'],
	},
]

const useStyles = makeStyles((theme) => ({
	root: {
		paddingTop: theme.spacing(8),
		paddingBottom: theme.spacing(8),
	},
	sectionTitle: {
		fontFamily: 'Lato, sans-serif',
		fontWeight: 900,
		marginBottom: theme.spacing(1),
	},
	divider: {
		width: 60,
		height: 4,
		backgroundColor: theme.palette.primary.main,
		marginBottom: theme.spacing(4),
		marginTop: theme.spacing(1),
	},
	loader: {
		display: 'flex',
		justifyContent: 'center',
		padding: theme.spacing(6),
	},
	viewAll: {
		marginTop: theme.spacing(5),
		textAlign: 'center',
	},
	viewAllBtn: {
		backgroundColor: theme.palette.primary.main,
		color: '#000',
		fontWeight: 700,
		padding: theme.spacing(1.2, 4),
		borderRadius: 30,
		'&:hover': { backgroundColor: '#8ef7d8' },
	},
}))

const HomeBody = () => {
	const classes = useStyles()
	const [posts, setPosts] = useState([])
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		getPosts()
			.then((data) => setPosts(data))
			.catch(() => setPosts([]))
			.finally(() => setLoading(false))
	}, [])

	const displayPosts = posts.length > 0 ? posts.slice(0, 6) : MOCK_POSTS

	return (
		<Container maxWidth='lg' className={classes.root}>
			<Typography variant='h4' className={classes.sectionTitle}>
				Latest Recipes
			</Typography>
			<div className={classes.divider} />

			{loading && (
				<div className={classes.loader}>
					<CircularProgress style={{ color: '#B0FBE8' }} />
				</div>
			)}

			<Grid container spacing={4}>
				{displayPosts.map((post) => (
					<Grid item xs={12} sm={6} md={4} key={post.id}>
						<PostCard post={post} />
					</Grid>
				))}
			</Grid>

			<div className={classes.viewAll}>
				<Button component={Link} to='/blog' variant='contained' className={classes.viewAllBtn} disableElevation>
					View All Recipes
				</Button>
			</div>
		</Container>
	)
}

export default HomeBody
