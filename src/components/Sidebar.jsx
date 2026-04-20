import { NavLink } from "react-router-dom";

const navLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/ai-analyze", label: "AI Analyze" },
  { to: "/progress-analytics", label: "Progress Analytics" },
];

function Sidebar() {
  return (
    <aside className="w-full border-r border-slate-200 bg-white md:min-h-[calc(100vh-4rem)] md:w-64">
      <nav className="p-4">
        <ul className="space-y-2">
          {navLinks.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `block rounded-md px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-100 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-100"
                  }`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;
