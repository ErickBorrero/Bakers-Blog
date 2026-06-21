import axios from 'axios'

const api = axios.create({
	baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
	headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
	const token = localStorage.getItem('token')
	if (token) {
		config.headers.Authorization = `Bearer ${token}`
	}
	return config
})

export const getPosts = () => api.get('/posts')
export const getPostById = (id) => api.get(`/posts/${id}`)
export const loginUser = (credentials) => api.post('/auth/login', credentials)
export const registerUser = (data) => api.post('/auth/register', data)

export default api
