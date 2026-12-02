import React, { useMemo, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

const studentLinks = [
  { name: "Home", path: "/" },
  { name: "Today's Meals", path: "/meals" },
  { name: "Book a Meal", path: "/book" },
  { name: "Complaints", path: "/complaints" },
  { name: "MyBookings", path: "/my-bookings" },
];

const adminLinks = [{ name: "Dashboard", path: "/admin-dashboard" }];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, [location.pathname]);

  const isAdmin = user?.role?.toLowerCase() === "admin";
  const links = isAdmin ? adminLinks : studentLinks;

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="fixed top-4 left-0 right-0 z-50 px-3 sm:px-5 md:px-8">
      <div className="max-w-8xl mx-auto">
        <div className="relative bg-white border border-red-100 rounded-2xl sm:rounded-full shadow-lg shadow-slate-900/5 px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={isAdmin ? "/admin-dashboard" : "/"}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 sm:gap-3 shrink-0"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full bg-secondary text-white font-bold flex items-center justify-center text-sm sm:text-base">
                FW
              </div>

              <span className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight text-slate-900">
                Food<span className="text-secondary">Wise</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-4 lg:gap-7 xl:gap-8">
              {links.map((l) => (
                <NavLink
                  key={l.path}
                  to={l.path}
                  end={l.path === "/"}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 whitespace-nowrap font-bold text-sm lg:text-base transition-colors ${
                      isActive
                        ? "text-secondary font-semibold"
                        : "text-primary hover:text-secondary"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {l.name}

                      {isActive && (
                        <span className="w-2 h-2 rounded-full bg-secondary" />
                      )}
                    </>
                  )}
                </NavLink>
              ))}

              {user ? (
                <div className="flex items-center gap-3 lg:gap-4">
                  <span className="text-sm text-slate-700 whitespace-nowrap">
                    Hi, {user.name}
                  </span>

                  <button
                    onClick={logout}
                    className="border border-secondary text-secondary px-4 lg:px-5 py-2 rounded-full text-sm font-medium hover:bg-red-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="border border-secondary text-secondary px-5 lg:px-6 py-2 rounded-full text-sm font-medium hover:bg-secondary hover:text-white transition-colors whitespace-nowrap"
                >
                  Login
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {menuOpen ? (
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>

          <div
            className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
              menuOpen
                ? "max-h-[500px] opacity-100 mt-4"
                : "max-h-0 opacity-0 mt-0"
            }`}
          >
            <div className="border-t border-slate-100 pt-3">
              <div className="flex flex-col gap-1">
                {links.map((l) => (
                  <NavLink
                    key={l.path}
                    to={l.path}
                    end={l.path === "/"}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-red-50 text-secondary"
                          : "text-slate-600 hover:bg-slate-50"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {l.name}

                        {isActive && (
                          <span className="w-2 h-2 rounded-full bg-secondary" />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>

              <div className="border-t border-slate-100 mt-3 pt-3">
                {user ? (
                  <div className="flex flex-col gap-3 px-3 pb-2">
                    <span className="text-sm text-slate-700">
                      Hi, {user.name}
                    </span>

                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                      }}
                      className="w-full border border-secondary text-secondary px-5 py-3 rounded-full text-sm font-semibold hover:bg-red-50 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="block w-full bg-secondary text-white text-center px-5 py-3 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity"
                  >
                    Login
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
