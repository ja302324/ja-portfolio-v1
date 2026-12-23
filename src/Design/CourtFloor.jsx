// A regulation court drawn to scale (1 unit = 0.1 ft). Full court is 940 x 500; half court is 470 x 500.
// Lines are painted white, the keys and center circle in Nigeria green.

function End({ flip }) {
    // One end of the court, drawn from the left baseline. flip mirrors it to the right end.
    const t = flip ? "translate(940 0) scale(-1 1)" : undefined
    return (
        <g transform={t}>
            <rect x="0" y="170" width="190" height="160" className="cf-paint" />
            <rect x="0" y="170" width="190" height="160" className="cf-line" />
            <path d="M190 190 A60 60 0 0 1 190 310" className="cf-line" />
            <path d="M190 190 A60 60 0 0 0 190 310" className="cf-line cf-dash" />
            <path d="M0 30 H140 A237.5 237.5 0 0 1 140 470 H0" className="cf-line" />
            <path d="M52.5 210 A40 40 0 0 1 52.5 290" className="cf-line" />
            <line x1="40" y1="220" x2="40" y2="280" className="cf-board" />
            <circle cx="52.5" cy="250" r="7.5" className="cf-rim" />
        </g>
    )
}

export default function CourtFloor({ half = false }) {
    const w = half ? 470 : 940
    // On phones the half court is turned so the basket sits at the far end and half court is nearest you.
    return (
        <svg className="cf" viewBox={half ? "0 0 500 470" : "0 0 940 500"} preserveAspectRatio="none" aria-hidden="true">
            <defs>
                <pattern id="cfPlanks" width="940" height="16" patternUnits="userSpaceOnUse">
                    <rect width="940" height="16" fill="#d7ae74" />
                    <rect y="15" width="940" height="1" fill="#b98a52" opacity="0.55" />
                    <rect x="120" width="1" height="16" fill="#b98a52" opacity="0.5" />
                    <rect x="510" width="1" height="16" fill="#b98a52" opacity="0.5" />
                    <rect x="830" width="1" height="16" fill="#b98a52" opacity="0.5" />
                </pattern>
                <pattern id="cfPlanks2" width="940" height="32" patternUnits="userSpaceOnUse" patternTransform="translate(0 16)">
                    <rect x="300" width="1" height="16" fill="#b98a52" opacity="0.5" />
                    <rect x="690" width="1" height="16" fill="#b98a52" opacity="0.5" />
                </pattern>
                <filter id="cfGrain" x="0" y="0" width="100%" height="100%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.9 0.04" numOctaves="2" seed="7" />
                    <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.28  0 0 0 0 0.12  0 0 0 0.18 0" />
                </filter>
                <radialGradient id="cfGlow" cx="50%" cy="50%" r="65%">
                    <stop offset="0%" stopColor="#fff6e6" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#3a2410" stopOpacity="0.35" />
                </radialGradient>
            </defs>
            <g transform={half ? "translate(500 0) rotate(90)" : undefined}>
            <rect width={w} height="500" fill="url(#cfPlanks)" />
            <rect width={w} height="500" fill="url(#cfPlanks2)" />
            <rect width={w} height="500" filter="url(#cfGrain)" />
            <rect width={w} height="500" fill="url(#cfGlow)" />

            <End />
            {!half && <End flip />}

            <rect x="2" y="2" width={w - 4} height="496" className="cf-line cf-bound" />
            {!half && <line x1="470" y1="0" x2="470" y2="500" className="cf-line" />}
            {half && <line x1="468" y1="0" x2="468" y2="500" className="cf-line" />}

            {!half && (
                <g>
                    <circle cx="470" cy="250" r="60" className="cf-paint" />
                    <circle cx="470" cy="250" r="60" className="cf-line" />
                    <circle cx="470" cy="250" r="20" className="cf-line" />
                    <image href="/design/signature.png" x="380" y="204" width="180" height="92" className="cf-sig" />
                </g>
            )}
            {half && (
                <g>
                    <path d="M470 190 A60 60 0 0 0 470 310" className="cf-paint" />
                    <path d="M470 190 A60 60 0 0 0 470 310" className="cf-line" />
                </g>
            )}
            </g>
            {half && <image href="/design/signature.png" x="180" y="398" width="140" height="72" className="cf-sig" />}
        </svg>
    )
}
