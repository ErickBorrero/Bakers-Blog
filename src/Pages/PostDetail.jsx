import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Container, Typography, Chip, Button, CircularProgress, makeStyles, Box } from '@material-ui/core'
import ArrowBackIcon from '@material-ui/icons/ArrowBack'
import { documentToReactComponents } from '@contentful/rich-text-react-renderer'
import { BLOCKS, INLINES } from '@contentful/rich-text-types'
import { getPostById } from '../services/api'
import NavBar from '../components/shared-components/NavBar'

const MOCK_POSTS = {
	'1': {
		id: '1',
		title: 'Classic Sourdough Bread',
		content: `Making sourdough bread at home is a deeply rewarding process. It starts with your starter — a live culture of wild yeast and bacteria that you feed daily. Once active, combine it with flour, water, and salt to form your dough.\n\nAfter a long bulk fermentation (8–12 hours at room temperature), shape the dough and place it in a floured banneton. Refrigerate overnight for a cold proof, which develops flavor.\n\nBake in a Dutch oven at 500°F — covered for the first 20 minutes, then uncovered to develop that iconic dark, crackly crust. Let it cool fully before slicing.`,
		image: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=1000',
		date: 'June 12, 2026',
		tags: ['Bread', 'Sourdough'],
		author: "Baker's Blog",
	},
	'2': {
		id: '2',
		title: 'Chocolate Lava Cake',
		content: `These individual chocolate cakes with a molten center are surprisingly simple to make. The key is using high-quality dark chocolate (70% or higher) and not overbaking.\n\nMelt butter and chocolate together, then whisk in eggs, sugar, and a small amount of flour. Pour into buttered ramekins and bake at 425°F for exactly 12 minutes — the edges should be set but the center still jiggly.\n\nServe immediately with vanilla ice cream or fresh berries. The contrast of warm cake and cold ice cream is simply perfect.`,
		image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=1000',
		date: 'June 5, 2026',
		tags: ['Dessert', 'Chocolate'],
		author: "Baker's Blog",
	},
	'3': {
		id: '3',
		title: 'French Croissants',
		content: `Croissants are the pinnacle of laminated dough — thin, alternating layers of butter and dough that puff apart in the oven to create a shatteringly flaky pastry.\n\nStart with a enriched dough (flour, milk, butter, yeast, sugar, salt). After the first rise, encase a cold butter block and perform a series of folds over two days. This creates hundreds of delicate layers.\n\nBake at 375°F until deeply golden brown. The smell alone is worth every hour of effort.`,
		image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=1000',
		date: 'May 28, 2026',
		tags: ['Pastry', 'French'],
		author: "Baker's Blog",
	},
}

const richTextOptions = {
	renderNode: {
		[BLOCKS.PARAGRAPH]: (node, children) => (
			<Typography paragraph style={{ lineHeight: 1.9, fontSize: '1.1rem' }}>
				{children}
			</Typography>
		),
		[BLOCKS.HEADING_2]: (node, children) => (
			<Typography variant='h5' style={{ fontFamily: 'Lato, sans-serif', fontWeight: 900, margin: '24px 0 8px' }}>
				{children}
			</Typography>
		),
		[BLOCKS.HEADING_3]: (node, children) => (
			<Typography variant='h6' style={{ fontFamily: 'Lato, sans-serif', fontWeight: 700, margin: '20px 0 6px' }}>
				{children}
			</Typography>
		),
		[BLOCKS.UL_LIST]: (node, children) => <ul style={{ lineHeight: 2, fontSize: '1.1rem', paddingLeft: 24 }}>{children}</ul>,
		[BLOCKS.OL_LIST]: (node, children) => <ol style={{ lineHeight: 2, fontSize: '1.1rem', paddingLeft: 24 }}>{children}</ol>,
		[BLOCKS.EMBEDDED_ASSET]: (node) => {
			const { file, title } = node.data.target.fields
			return <img src={'https:' + file.url} alt={title} style={{ width: '100%', borderRadius: 8, margin: '16px 0' }} />
		},
		[INLINES.HYPERLINK]: (node, children) => (
			<a href={node.data.uri} target='_blank' rel='noopener noreferrer' style={{ color: '#00897b' }}>
				{children}
			</a>
		),
	},
}

const useStyles = makeStyles((theme) => ({
	root: {
		paddingTop: theme.spacing(6),
		paddingBottom: theme.spacing(8),
	},
	heroImage: {
		width: '100%',
		height: 400,
		objectFit: 'cover',
		borderRadius: 12,
		marginBottom: theme.spacing(4),
	},
	tag: {
		marginRight: theme.spacing(0.5),
		backgroundColor: theme.palette.primary.main,
		marginBottom: theme.spacing(2),
	},
	title: {
		fontFamily: 'Lato, sans-serif',
		fontWeight: 900,
		marginBottom: theme.spacing(1),
	},
	meta: {
		color: theme.palette.text.secondary,
		marginBottom: theme.spacing(4),
	},
	body: {
		lineHeight: 1.9,
		fontSize: '1.1rem',
		whiteSpace: 'pre-line',
	},
	backBtn: {
		marginBottom: theme.spacing(3),
	},
	loader: {
		display: 'flex',
		justifyContent: 'center',
		paddingTop: theme.spacing(8),
	},
}))

const PostDetail = () => {
	const { id } = useParams()
	const classes = useStyles()
	const [post, setPost] = useState(null)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		getPostById(id)
			.then((data) => setPost(data))
			.catch(() => setPost(null))
			.finally(() => setLoading(false))
	}, [id])

	const displayPost = post || MOCK_POSTS[id]

	return (
		<>
			<NavBar />
			<Container maxWidth='md' className={classes.root}>
				<Button component={Link} to='/blog' startIcon={<ArrowBackIcon />} className={classes.backBtn}>
					Back to Recipes
				</Button>

				{loading && !displayPost && (
					<div className={classes.loader}>
						<CircularProgress style={{ color: '#B0FBE8' }} />
					</div>
				)}

				{displayPost && (
					<>
						{displayPost.image && <img src={displayPost.image} alt={displayPost.title} className={classes.heroImage} />}
						<Box>
							{(displayPost.tags || []).map((tag) => (
								<Chip key={tag} label={tag} size='small' className={classes.tag} />
							))}
						</Box>
						<Typography variant='h3' className={classes.title}>
							{displayPost.title}
						</Typography>
						<Typography className={classes.meta}>
							{displayPost.date}&nbsp;·&nbsp;{displayPost.author}
						</Typography>
						{displayPost.body ? documentToReactComponents(displayPost.body, richTextOptions) : <Typography className={classes.body}>{displayPost.content}</Typography>}
					</>
				)}

				{!loading && !displayPost && <Typography color='textSecondary'>Recipe not found.</Typography>}
			</Container>
		</>
	)
}

export default PostDetail
