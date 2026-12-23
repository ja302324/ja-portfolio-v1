import { Routes, Route, Navigate } from 'react-router-dom'
import Home from "./Home/Home"
import Portfolio from "./Portfolio/Portfolio"
import BrandDesign from "./Projects/BrandDesign"

const App = () => {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/projects/brand-design" element={<BrandDesign />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

export default App;
