import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'

const DesignHome = lazy(() => import("./Design/Home"))
const DoorPage = lazy(() => import("./Design/DoorPage"))
const Project = lazy(() => import("./Design/Project"))
const HopeHqDemo = lazy(() => import("./Design/demos/HopeHqDemo"))
const Arena = lazy(() => import("./Design/court3d/Arena"))
const GreenRoomDemo = lazy(() => import("./Design/demos/GreenRoomDemo"))
const KleosDemo = lazy(() => import("./Design/demos/KleosDemo"))
const TastyFingersDemo = lazy(() => import("./Design/demos/TastyFingersDemo"))

const wait = (el) => <Suspense fallback={<div className="ds" />}>{el}</Suspense>

// Old preview links (/design/...) land on the same page at its new address.
const FromDesign = () => {
    const { pathname, hash } = useLocation()
    const rest = pathname.replace(/^\/design/, "").replace(/^\/(arena|court)$/, "/") || "/"
    return <Navigate to={rest + hash} replace />
}
const App = () => {
    return (
        <Routes>
            <Route path="/" element={wait(<Arena />)} />
            <Route path="/home" element={wait(<DesignHome />)} />
            <Route path="/software" element={wait(<DoorPage kind="software" />)} />
            <Route path="/creative" element={wait(<DoorPage kind="creative" />)} />
            <Route path="/creative/:id" element={wait(<Project />)} />
            <Route path="/hope" element={wait(<DoorPage kind="hope" />)} />
            <Route path="/demo/hope-hq" element={wait(<HopeHqDemo />)} />
            <Route path="/demo/green-room" element={wait(<GreenRoomDemo />)} />
            <Route path="/demo/kleos" element={wait(<KleosDemo />)} />
            <Route path="/demo/tasty-fingers" element={wait(<TastyFingersDemo />)} />
            <Route path="/portfolio" element={<Navigate to="/creative" replace />} />
            <Route path="/projects/*" element={<Navigate to="/creative" replace />} />
            <Route path="/design/*" element={<FromDesign />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

export default App;
