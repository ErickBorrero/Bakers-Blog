const initialState = {
	posts: [],
	currentPost: null,
	loading: false,
	error: null,
}

export default function postsReducer(state = initialState, action) {
	switch (action.type) {
		case 'FETCH_POSTS_REQUEST':
			return { ...state, loading: true, error: null }
		case 'FETCH_POSTS_SUCCESS':
			return { ...state, loading: false, posts: action.payload }
		case 'FETCH_POSTS_FAILURE':
			return { ...state, loading: false, error: action.payload }
		case 'FETCH_POST_SUCCESS':
			return { ...state, loading: false, currentPost: action.payload }
		default:
			return state
	}
}
