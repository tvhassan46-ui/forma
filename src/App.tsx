import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import HomePage from './pages/HomePage';

const ShopPage = lazy(() => import('./pages/ShopPage'));
const CollectionsPage = lazy(() => import('./pages/CollectionsPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const ShowroomPage = lazy(() => import('./pages/ShowroomPage'));
const StoryPage = lazy(() => import('./pages/StoryPage'));
const SavedPage = lazy(() => import('./pages/SavedPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="collections" element={<CollectionsPage />} />
        <Route path="product/:slug" element={<ProductPage />} />
        <Route path="showroom" element={<ShowroomPage />} />
        <Route path="story" element={<StoryPage />} />
        <Route path="saved" element={<SavedPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="privacy" element={<LegalPage kind="privacy" />} />
        <Route path="terms" element={<LegalPage kind="terms" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
