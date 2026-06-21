import React, { useState } from 'react'
import { Container, Typography, TextField, Button, Box, Divider, makeStyles } from '@material-ui/core'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import GoogleLogin from 'react-google-login'
import FacebookLogin from 'react-facebook-login/dist/facebook-login-render-props'
import { login } from '../store/actions/authActions'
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
	},
	field: {
		marginBottom: theme.spacing(2),
	},
	submitBtn: {
		backgroundColor: theme.palette.primary.main,
		color: '#000',
		fontWeight: 700,
		padding: theme.spacing(1.2, 4),
		borderRadius: 30,
		width: '100%',
		marginBottom: theme.spacing(2),
		'&:hover': { backgroundColor: '#8ef7d8' },
	},
	googleBtn: {
		width: '100%',
		padding: theme.spacing(1.2),
		borderRadius: 30,
		border: '1px solid #ddd',
		marginBottom: theme.spacing(1.5),
		fontWeight: 700,
		textTransform: 'none',
		backgroundColor: '#fff',
		'&:hover': { backgroundColor: '#f5f5f5' },
	},
	facebookBtn: {
		width: '100%',
		padding: theme.spacing(1.2),
		borderRadius: 30,
		backgroundColor: '#1877F2',
		color: '#fff',
		fontWeight: 700,
		textTransform: 'none',
		'&:hover': { backgroundColor: '#145dbf' },
	},
	orDivider: {
		display: 'flex',
		alignItems: 'center',
		margin: theme.spacing(2, 0),
		'& span': {
			padding: theme.spacing(0, 1.5),
			color: theme.palette.text.secondary,
			fontSize: 13,
		},
	},
	error: {
		color: 'red',
		marginBottom: theme.spacing(2),
		fontSize: 14,
	},
}))

const Login = () => {
	const classes = useStyles()
	const dispatch = useDispatch()
	const navigate = useNavigate()
	const { error, loading } = useSelector((state) => state.auth)
	const [form, setForm] = useState({ email: '', password: '' })

	const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

	const handleSubmit = async (e) => {
		e.preventDefault()
		await dispatch(login(form))
		navigate('/')
	}

	const handleGoogleSuccess = (response) => {
		// TODO: send response.tokenId to your backend for verification
		console.log('Google login success:', response)
	}

	const handleGoogleFailure = (err) => {
		console.error('Google login failed:', err)
	}

	const handleFacebookCallback = (response) => {
		// TODO: send response.accessToken to your backend for verification
		console.log('Facebook login success:', response)
	}

	return (
		<>
			<NavBar />
			<Container maxWidth='sm' className={classes.root}>
				<Typography variant='h3' className={classes.title}>
					Welcome Back
				</Typography>
				<div className={classes.divider} />
				<Typography className={classes.subtitle}>Sign in to your Baker&apos;s Blog account.</Typography>

				{error && <Typography className={classes.error}>{error}</Typography>}

				<Box component='form' onSubmit={handleSubmit}>
					<TextField className={classes.field} label='Email Address' name='email' type='email' variant='outlined' fullWidth required value={form.email} onChange={handleChange} />
					<TextField className={classes.field} label='Password' name='password' type='password' variant='outlined' fullWidth required value={form.password} onChange={handleChange} />
					<Button type='submit' variant='contained' className={classes.submitBtn} disableElevation disabled={loading}>
						{loading ? 'Signing in...' : 'Sign In'}
					</Button>
				</Box>

				<div className={classes.orDivider}>
					<Divider style={{ flex: 1 }} />
					<span>OR</span>
					<Divider style={{ flex: 1 }} />
				</div>

				<GoogleLogin
					clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID'}
					onSuccess={handleGoogleSuccess}
					onFailure={handleGoogleFailure}
					render={(renderProps) => (
						<Button onClick={renderProps.onClick} className={classes.googleBtn} variant='outlined'>
							Continue with Google
						</Button>
					)}
				/>

				<FacebookLogin
					appId={process.env.REACT_APP_FACEBOOK_APP_ID || 'YOUR_FACEBOOK_APP_ID'}
					callback={handleFacebookCallback}
					render={(renderProps) => (
						<Button onClick={renderProps.onClick} className={classes.facebookBtn} variant='contained' disableElevation>
							Continue with Facebook
						</Button>
					)}
				/>
			</Container>
		</>
	)
}

export default Login
