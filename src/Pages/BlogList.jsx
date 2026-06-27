import React, { useEffect, useState } from 'react'
import { Container, Typography, Grid, TextField, InputAdornment, makeStyles } from '@material-ui/core'
import SearchIcon from '@material-ui/icons/Search'
import { getPosts } from '../services/api'
import PostCard from '../components/shared-components/PostCard'
import NavBar from '../components/shared-components/NavBar'

const MOCK_POSTS = [
	{
		id: '1',
		title: 'Classic Sourdough Bread',
		excerpt: 'Learn how to bake the perfect sourdough loaf from scratch.',
		image: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=600',
		date: 'June 12, 2026',
		tags: ['Bread', 'Sourdough'],
	},
	{
		id: '2',
		title: 'Chocolate Lava Cake',
		excerpt: 'A rich, decadent dessert with a molten chocolate center.',
		image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600',
		date: 'June 5, 2026',
		tags: ['Dessert', 'Chocolate'],
	},
	{
		id: '3',
		title: 'French Croissants',
		excerpt: 'Master the art of laminated dough with flaky, buttery croissants.',
		image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600',
		date: 'May 28, 2026',
		tags: ['Pastry', 'French'],
	},
	{
		id: '4',
		title: 'Blueberry Muffins',
		excerpt: 'Moist, tender muffins packed with juicy blueberries.',
		image: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=600',
		date: 'May 20, 2026',
		tags: ['Muffins', 'Breakfast'],
	},
	{
		id: '5',
		title: 'Cinnamon Rolls',
		excerpt: 'Soft, pillowy cinnamon rolls with cream cheese frosting.',
		image: 'https://images.unsplash.com/photo-1649308401368-a68b77116605?q=80&w=747&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
		date: 'May 15, 2026',
		tags: ['Sweet Rolls', 'Breakfast'],
	},
	{
		id: '6',
		title: 'Lemon Tart',
		excerpt: 'A bright and tangy lemon curd in a buttery shortcrust pastry shell.',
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
	header: {
		fontFamily: 'Lato, sans-serif',
		fontWeight: 900,
		marginBottom: theme.spacing(1),
	},
	divider: {
		width: 60,
		height: 4,
		backgroundColor: theme.palette.primary.main,
		marginTop: theme.spacing(1),
		marginBottom: theme.spacing(3),
	},
	subheader: {
		color: theme.palette.text.secondary,
		marginBottom: theme.spacing(4),
	},
	search: {
		marginBottom: theme.spacing(5),
		maxWidth: 400,
	},
}))

const BlogList = () => {
	const classes = useStyles()
	const [posts, setPosts] = useState([])
	const [search, setSearch] = useState('')

	useEffect(() => {
		getPosts()
			.then((data) => setPosts(data))
			.catch(() => setPosts([]))
	}, [])

	const allPosts = posts.length > 0 ? posts : MOCK_POSTS
	const filtered = allPosts.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()) || (p.tags || []).some((t) => t.toLowerCase().includes(search.toLowerCase())))

	return (
		<>
			<NavBar />
			<Container maxWidth='lg' className={classes.root}>
				<Typography variant='h3' className={classes.header}>
					All Recipes
				</Typography>
				<div className={classes.divider} />
				<Typography className={classes.subheader}>Browse our full collection of baking recipes, tips, and guides.</Typography>
				<TextField
					className={classes.search}
					variant='outlined'
					placeholder='Search recipes or tags...'
					size='small'
					fullWidth
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					InputProps={{
						startAdornment: (
							<InputAdornment position='start'>
								<SearchIcon />
							</InputAdornment>
						),
					}}
				/>
				<Grid container spacing={4}>
					{filtered.map((post) => (
						<Grid item xs={12} sm={6} md={4} key={post.id}>
							<PostCard post={post} />
						</Grid>
					))}
					{filtered.length === 0 && (
						<Grid item xs={12}>
							<Typography color='textSecondary'>No recipes found for &ldquo;{search}&rdquo;.</Typography>
						</Grid>
					)}
				</Grid>
			</Container>
		</>
	)
}

export default BlogList
