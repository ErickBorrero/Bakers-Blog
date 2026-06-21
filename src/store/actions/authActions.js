import { loginUser, registerUser } from '../../services/api'

export const login = (credentials) => async (dispatch) => {
	dispatch({ type: 'AUTH_REQUEST' })
	try {
		const { data } = await loginUser(credentials)
		localStorage.setItem('token', data.token)
		dispatch({ type: 'AUTH_SUCCESS', payload: data.user })
	} catch (error) {
		dispatch({
			type: 'AUTH_FAILURE',
			payload: error.response?.data?.message || error.message,
		})
	}
}

export const logout = () => (dispatch) => {
	localStorage.removeItem('token')
	dispatch({ type: 'LOGOUT' })
}

export const register = (userData) => async (dispatch) => {
	dispatch({ type: 'AUTH_REQUEST' })
	try {
		const { data } = await registerUser(userData)
		localStorage.setItem('token', data.token)
		dispatch({ type: 'AUTH_SUCCESS', payload: data.user })
	} catch (error) {
		dispatch({
			type: 'AUTH_FAILURE',
			payload: error.response?.data?.message || error.message,
		})
	}
}
