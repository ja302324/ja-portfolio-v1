// Engineering projects shown on the home page.
// Only facts Jesse has confirmed go here. Leave a link out when it is not public.

export const engineeringProjects = [
    {
        id: "hope-hq",
        name: "HOPE HQ",
        kind: "Operations hub for a nonprofit team",
        status: "Private, team only",
        summary:
            "One place for The HOPE Project team to run its work: tasks, messages, meetings and reminders.",
        role:
            "I designed it and direct its build with Claude Code. Every change ships through a reviewed pull request, CI checks and database migrations.",
        stack: ["Next.js", "Vercel", "CI checks", "Database migrations"],
        links: [],
    },
    {
        id: "green-room",
        name: "Green Room",
        kind: "Player tracking for national team staffs",
        status: "Private, access approved by hand",
        summary:
            "Keeps player pools and profiles for national team coaching staffs, with a daily data sync and a discovery flow that sends new candidates to a staff approval queue.",
        role:
            "Founder. I designed the product and its data model and lead the build: federation scoped access, AI summaries and automated tests.",
        stack: ["Next.js", "TypeScript", "Supabase Postgres", "Row level security", "Vercel"],
        links: [],
    },
    {
        id: "tasty-fingers",
        name: "Tasty Fingers Ordering",
        kind: "Online ordering for my family's restaurant",
        status: "Live",
        summary:
            "Customers order and pay online. The kitchen accepts each order on a staff dashboard, sets the prep time, and customers get a text when their pickup time changes.",
        role:
            "I built it and maintain it through Saved By Design, backed by automated tests.",
        stack: ["Stripe", "Supabase", "Text alerts", "Staff dashboard"],
        links: [{ label: "Visit the site", href: "https://tastyfingerrestaurant.com" }],
    },
    {
        id: "kleos",
        name: "Kleos",
        kind: "AI design companion, my capstone",
        status: "Capstone, 2026",
        summary:
            "Describe a project and Kleos builds a mood board: Claude writes the design directions, paired with Pexels images and Colormind palettes.",
        role:
            "I designed and built it end to end. Every Claude response is checked on the backend before it reaches the user.",
        stack: ["React", "Vite", "Python", "FastAPI", "Supabase Postgres", "Claude API"],
        links: [{ label: "Code on GitHub", href: "https://github.com/ja302324/Kleos" }],
    },
]
