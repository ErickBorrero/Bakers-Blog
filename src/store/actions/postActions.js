import { getPosts, getPostById } from '../../services/api'

export const fetchPosts = () => async (dispatch) => {
	dispatch({ type: 'FETCH_POSTS_REQUEST' })
	try {
		const { data } = await getPosts()
		dispatch({ type: 'FETCH_POSTS_SUCCESS', payload: data })
	} catch (error) {
		dispatch({ type: 'FETCH_POSTS_FAILURE', payload: error.message })
	}
}

export const fetchPostById = (id) => async (dispatch) => {
	dispatch({ type: 'FETCH_POSTS_REQUEST' })
	try {
		const { data } = await getPostById(id)
		dispatch({ type: 'FETCH_POST_SUCCESS', payload: data })
	} catch (error) {
		dispatch({ type: 'FETCH_POSTS_FAILURE', payload: error.message })
	}
}
