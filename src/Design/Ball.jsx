// A basketball drawn in SVG: pebbled orange leather, black channels, spherical light.
export default function Ball({ id = "b" }) {
    return (
        <svg className="bb" viewBox="0 0 200 200" aria-hidden="true">
            <defs>
                <radialGradient id={`${id}-base`} cx="36%" cy="30%" r="78%">
                    <stop offset="0%" stopColor="#f6a15a" />
                    <stop offset="38%" stopColor="#e2731f" />
                    <stop offset="78%" stopColor="#b44f12" />
                    <stop offset="100%" stopColor="#6e2a06" />
                </radialGradient>
                <radialGradient id={`${id}-spec`} cx="34%" cy="27%" r="26%">
                    <stop offset="0%" stopColor="#fff3e0" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#fff3e0" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`${id}-rim`} cx="50%" cy="50%" r="50%">
                    <stop offset="80%" stopColor="#000" stopOpacity="0" />
                    <stop offset="100%" stopColor="#2b0f02" stopOpacity="0.55" />
                </radialGradient>
                <filter id={`${id}-pebble`} x="0" y="0" width="100%" height="100%">
                    <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3" result="n" />
                    <feDiffuseLighting in="n" surfaceScale="1.4" lightingColor="#ffd2a8" result="lit">
                        <feDistantLight azimuth="235" elevation="55" />
                    </feDiffuseLighting>
                    <feComposite in="lit" in2="SourceGraphic" operator="in" />
                </filter>
                <clipPath id={`${id}-clip`}><circle cx="100" cy="100" r="96" /></clipPath>
            </defs>
            <circle cx="100" cy="100" r="96" fill={`url(#${id}-base)`} />
            <g clipPath={`url(#${id}-clip)`}>
                <rect width="200" height="200" fill="#fff" filter={`url(#${id}-pebble)`} opacity="0.22" style={{ mixBlendMode: "multiply" }} />
                <g fill="none" stroke="#1b0d05" strokeWidth="5" strokeLinecap="round">
                    <path d="M100 4 C86 40 86 160 100 196" />
                    <path d="M4 104 C60 86 140 86 196 104" />
                    <path d="M36 22 C70 52 72 150 30 184" />
                    <path d="M164 22 C130 52 128 150 170 184" />
                </g>
            </g>
            <circle cx="100" cy="100" r="96" fill={`url(#${id}-spec)`} />
            <circle cx="100" cy="100" r="96" fill={`url(#${id}-rim)`} />
        </svg>
    )
}
