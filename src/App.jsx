import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import ReviewsPage from './pages/ReviewsPage'
import MyReviewsPage from './pages/MyReviewsPage'
import AdminPage from './pages/AdminPage'

export default function App() {
  return (
    <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh' }}>
      <Navbar />
      <main style={{ flex:1 }}>
        <Routes>
          <Route path="/"              element={<HomePage/>}/>
          <Route path="/login"         element={<LoginPage/>}/>
          <Route path="/register"      element={<RegisterPage/>}/>
          <Route path="/reviews"       element={<ReviewsPage/>}/>
          <Route path="/products/:productId" element={<ProductDetailsPage/>}/>
          <Route path="/my-reviews"    element={<ProtectedRoute><MyReviewsPage/></ProtectedRoute>}/>
          <Route path="/admin"         element={<ProtectedRoute adminOnly><AdminPage/></ProtectedRoute>}/>
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
