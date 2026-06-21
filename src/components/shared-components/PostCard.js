import React from 'react'
import { Card, CardActionArea, CardContent, CardMedia, Typography, Chip, makeStyles } from '@material-ui/core'
import { Link } from 'react-router-dom'

const useStyles = makeStyles((theme) => ({
	card: {
		height: '100%',
		display: 'flex',
		flexDirection: 'column',
		borderRadius: 12,
		transition: 'transform 0.2s ease, box-shadow 0.2s ease',
		'&:hover': {
			transform: 'translateY(-4px)',
			boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
		},
	},
	media: {
		height: 200,
	},
	content: {
		flexGrow: 1,
		padding: theme.spacing(2),
	},
	tag: {
		marginRight: theme.spacing(0.5),
		marginBottom: theme.spacing(1),
		backgroundColor: theme.palette.primary.main,
		fontSize: 11,
	},
	date: {
		fontSize: 12,
		color: theme.palette.text.secondary,
		marginBottom: theme.spacing(0.5),
	},
	title: {
		fontFamily: 'Lato, sans-serif',
		fontWeight: 900,
		fontSize: 18,
		marginBottom: theme.spacing(1),
	},
	excerpt: {
		color: theme.palette.text.secondary,
		fontSize: 14,
		overflow: 'hidden',
		display: '-webkit-box',
		WebkitLineClamp: 3,
		WebkitBoxOrient: 'vertical',
	},
	link: {
		textDecoration: 'none',
		color: 'inherit',
		height: '100%',
		display: 'block',
	},
}))

const PostCard = ({ post }) => {
	const classes = useStyles()
	const { id, title, excerpt, image, date, tags = [] } = post

	return (
		<Link to={`/blog/${id}`} className={classes.link}>
			<Card className={classes.card} elevation={2}>
				<CardActionArea style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
					{image && <CardMedia className={classes.media} image={image} title={title} />}
					<CardContent className={classes.content}>
						{tags.map((tag) => (
							<Chip key={tag} label={tag} size='small' className={classes.tag} />
						))}
						<Typography className={classes.date}>{date}</Typography>
						<Typography className={classes.title}>{title}</Typography>
						<Typography className={classes.excerpt}>{excerpt}</Typography>
					</CardContent>
				</CardActionArea>
			</Card>
		</Link>
	)
}

export default PostCard
