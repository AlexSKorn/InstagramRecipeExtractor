import { Link, useLocation } from "react-router-dom"
import { Home, BookOpen } from "lucide-react"

export function Navbar() {
  const location = useLocation()

  const navItems = [
    { to: "/", label: "Home", icon: Home },
    { to: "/recipes", label: "Saved Recipes", icon: BookOpen },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 py-3">
      <div className="max-w-4xl mx-auto">
        <div className="glass-card px-4 py-2 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="text-xl font-bold">
            <span className="gradient-text">Insta-Recipe</span>
            <span className="text-cyan-400">.md</span>
          </Link>

          {/* Nav Links */}
          <div className="flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => {
              const isActive =
                to === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(to)

              return (
                <Link
                  key={to}
                  to={to}
                  className={`
                    flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                    ${
                      isActive
                        ? "bg-violet-500/20 text-violet-300"
                        : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                    }
                  `}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}
