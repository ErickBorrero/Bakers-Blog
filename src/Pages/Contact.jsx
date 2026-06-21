import React, { useState } from 'react'
import { Container, Typography, TextField, Button, Box, Snackbar, makeStyles } from '@material-ui/core'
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
	subtitle: {
		color: theme.palette.text.secondary,
		marginBottom: theme.spacing(4),
		lineHeight: 1.8,
	},
	field: {
		marginBottom: theme.spacing(3),
	},
	submitBtn: {
		backgroundColor: theme.palette.primary.main,
		color: '#000',
		fontWeight: 700,
		padding: theme.spacing(1.2, 4),
		borderRadius: 30,
		'&:hover': { backgroundColor: '#8ef7d8' },
	},
}))

const Contact = () => {
	const classes = useStyles()
	const [form, setForm] = useState({ name: '', email: '', message: '' })
	const [open, setOpen] = useState(false)

	const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

	const handleSubmit = (e) => {
		e.preventDefault()
		// TODO: wire to API endpoint
		setOpen(true)
		setForm({ name: '', email: '', message: '' })
	}

	return (
		<>
			<NavBar />
			<Container maxWidth='sm' className={classes.root}>
				<Typography variant='h3' className={classes.title}>
					Get in Touch
				</Typography>
				<div className={classes.divider} />
				<Typography className={classes.subtitle}>Have a recipe request, a question, or just want to say hello? We&apos;d love to hear from you. Drop us a message below.</Typography>
				<Box component='form' onSubmit={handleSubmit}>
					<TextField className={classes.field} label='Your Name' name='name' variant='outlined' fullWidth required value={form.name} onChange={handleChange} />
					<TextField className={classes.field} label='Email Address' name='email' type='email' variant='outlined' fullWidth required value={form.email} onChange={handleChange} />
					<TextField className={classes.field} label='Message' name='message' variant='outlined' fullWidth required multiline rows={5} value={form.message} onChange={handleChange} />
					<Button type='submit' variant='contained' className={classes.submitBtn} disableElevation>
						Send Message
					</Button>
				</Box>
				<Snackbar open={open} autoHideDuration={4000} onClose={() => setOpen(false)} message="Message sent! We'll get back to you soon." />
			</Container>
		</>
	)
}

export default Contact
