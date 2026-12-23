import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Home from "./Home/Home"
import Portfolio from "./Portfolio/Portfolio"
import BrandDesign from "./Projects/BrandDesign"
import PreviewIndex from "./Preview/PreviewIndex"
import Doors from "./Preview/Doors"
import Reel from "./Preview/Reel"

const Court = lazy(() => import("./Preview/Court"))

const App = () => {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/projects/brand-design" element={<BrandDesign />} />
            <Route path="/preview" element={<PreviewIndex />} />
            <Route path="/preview/doors" element={<Doors />} />
            <Route path="/preview/reel" element={<Reel />} />
            <Route path="/preview/court" element={<Suspense fallback={<div className="pv" />}><Court /></Suspense>} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

export default App;
