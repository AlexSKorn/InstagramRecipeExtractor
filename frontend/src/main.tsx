import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import RecipesPage from './RecipesPage.tsx'
import RecipeDetailPage from './RecipeDetail.tsx'
import { Layout } from './components/layout.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/recipes" element={<RecipesPage />} />
          <Route path="/recipes/:filename" element={<RecipeDetailPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  </StrictMode>,
)
