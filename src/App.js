import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Home from './Pages/Home'
import BlogList from './Pages/BlogList'
import PostDetail from './Pages/PostDetail'
import About from './Pages/About'
import Contact from './Pages/Contact'
import Login from './Pages/Login'

function App() {
	return (
		<Router>
			<Routes>
				<Route path='/' element={<Home />} />
				<Route path='/blog' element={<BlogList />} />
				<Route path='/blog/:id' element={<PostDetail />} />
				<Route path='/about' element={<About />} />
				<Route path='/contact' element={<Contact />} />
				<Route path='/login' element={<Login />} />
			</Routes>
		</Router>
	)
}

export default App
