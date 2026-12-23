import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Home from "./Home/Home"
import Portfolio from "./Portfolio/Portfolio"
import BrandDesign from "./Projects/BrandDesign"
import PreviewIndex from "./Preview/PreviewIndex"
import Doors from "./Preview/Doors"
import Reel from "./Preview/Reel"

const Court = lazy(() => import("./Preview/Court"))
const DesignEntry = lazy(() => import("./Design/Entry"))
const DesignHome = lazy(() => import("./Design/Home"))
const DoorPage = lazy(() => import("./Design/DoorPage"))
const Project = lazy(() => import("./Design/Project"))
const HopeHqDemo = lazy(() => import("./Design/demos/HopeHqDemo"))
const Court3D = lazy(() => import("./Design/court3d/Court3D"))
const Arena = lazy(() => import("./Design/court3d/Arena"))
const GreenRoomDemo = lazy(() => import("./Design/demos/GreenRoomDemo"))
const KleosDemo = lazy(() => import("./Design/demos/KleosDemo"))
const TastyFingersDemo = lazy(() => import("./Design/demos/TastyFingersDemo"))

const wait = (el) => <Suspense fallback={<div className="ds" />}>{el}</Suspense>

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
            <Route path="/design" element={wait(<Arena />)} />
            <Route path="/design/court" element={wait(<DesignEntry />)} />
            <Route path="/design/home" element={wait(<DesignHome />)} />
            <Route path="/design/software" element={wait(<DoorPage kind="software" />)} />
            <Route path="/design/creative" element={wait(<DoorPage kind="creative" />)} />
            <Route path="/design/creative/:id" element={wait(<Project />)} />
            <Route path="/design/demo/hope-hq" element={wait(<HopeHqDemo />)} />
            <Route path="/design/demo/green-room" element={wait(<GreenRoomDemo />)} />
            <Route path="/design/demo/kleos" element={wait(<KleosDemo />)} />
            <Route path="/design/demo/tasty-fingers" element={wait(<TastyFingersDemo />)} />
            <Route path="/design/court-3d/floor" element={wait(<Court3D variant="floor" />)} />
            <Route path="/design/court-3d/gym" element={wait(<Court3D variant="gym" />)} />
            <Route path="/design/arena" element={wait(<Arena />)} />
            <Route path="/design/hope" element={wait(<DoorPage kind="hope" />)} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

export default App;
