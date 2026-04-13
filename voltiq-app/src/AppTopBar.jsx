import { Link, NavLink } from "react-router-dom";
import { motion } from "motion/react";
import { useVoltiqTheme } from "./VoltiqThemeProvider.jsx";
import { useVoltiqMotion } from "./motion-voltiq.js";
import "./AppTopBar.css";

function navClass({ isActive }) {
  return "voltiq-app-top-bar__link" + (isActive ? " voltiq-app-top-bar__link--active" : "");
}

export default function AppTopBar() {
  const { theme, toggleTheme } = useVoltiqTheme();
  const { reduced, softSpring } = useVoltiqMotion();

  return (
    <motion.header
      className="voltiq-app-top-bar"
      role="banner"
      initial={reduced ? false : { y: "-100%" }}
      animate={{ y: 0 }}
      transition={reduced ? { duration: 0 } : { ...softSpring, delay: 0.04 }}
    >
      <div className="voltiq-app-top-bar__inner">
        <Link to="/" className="voltiq-app-top-bar__brand">
          <span className="voltiq-app-top-bar__mark" aria-hidden="true">
            ⚡
          </span>
          <span className="voltiq-app-top-bar__wordmark">Voltiq</span>
        </Link>

        <nav className="voltiq-app-top-bar__nav" aria-label="Site">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/app" className={navClass}>
            Estimator
          </NavLink>
          <Link to={{ pathname: "/", hash: "how-voltiq-works" }} className="voltiq-app-top-bar__link">
            How it works
          </Link>
          <Link to={{ pathname: "/", hash: "savings" }} className="voltiq-app-top-bar__link">
            Savings
          </Link>
        </nav>

        <button
          type="button"
          className="voltiq-app-top-bar__theme vtq-btn--secondary"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </div>
    </motion.header>
  );
}
