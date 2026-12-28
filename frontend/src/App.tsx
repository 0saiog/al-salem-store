import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { StoreProvider } from './context/StoreContext'
import { Admin } from './pages/Admin'
import { Checkout } from './pages/Checkout'
import { Collections } from './pages/Collections'
import { Contact } from './pages/Contact'
import { Home } from './pages/Home'
import { Materials } from './pages/Materials'
import { NotFound } from './pages/NotFound'
import { OrderConfirmation } from './pages/OrderConfirmation'
import { ProductDetail } from './pages/ProductDetail'
import { Projects } from './pages/Projects'
import { Samples } from './pages/Samples'
import { Track } from './pages/Track'
import { Trade } from './pages/Trade'

const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/'

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <StoreProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="materials" element={<Materials />} />
            <Route path="materials/:slug" element={<ProductDetail />} />
            <Route path="collections" element={<Collections />} />
            <Route path="projects" element={<Projects />} />
            <Route path="trade" element={<Trade />} />
            <Route path="samples" element={<Samples />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="checkout/confirmation" element={<OrderConfirmation />} />
            <Route path="track" element={<Track />} />
            <Route path="contact" element={<Contact />} />
            <Route path="admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </StoreProvider>
    </BrowserRouter>
  )
}
