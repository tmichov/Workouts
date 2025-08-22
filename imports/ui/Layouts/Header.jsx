import React, { useState } from "react";
import { Meteor } from "meteor/meteor";
import { useTracker } from "meteor/react-meteor-data";
import { Menu, X } from "lucide-react";
import { Link } from "react-router-dom";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const { user } = useTracker(() => ({
    user: Meteor.user(),
  }));

  const handleLogout = () => {
    Meteor.logout((error) => {
      if (error) {
        console.error("Logout failed:", error);
      } else {
        console.log("Logout successful");
      }
    });
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50 bg-gray-800 text-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/" className="text-xl sm:text-2xl font-bold">
            Koj Kolku
          </Link>

          {/* Mobile Menu Button */}
          <button className="md:hidden" onClick={toggleMenu}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-6 text-sm font-medium">
            {user ? (
              <>
                <Link to="/" className="hover:underline">
                  Home
                </Link>
                <Link to="/profile" className="hover:underline">
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="hover:underline focus:outline-none cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:underline">
                  Login
                </Link>
                <Link to="/register" className="hover:underline">
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>

        {/* Mobile Dropdown Menu */}
        {menuOpen && (
          <div className="md:hidden bg-gray-700 text-white p-4">
            <nav className="flex flex-col space-y-3">
              {user ? (
                <>
                  <Link to="/" onClick={toggleMenu} className="hover:underline">
                    Home
                  </Link>
                  <Link
                    to="/profile"
                    onClick={toggleMenu}
                    className="hover:underline"
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      toggleMenu();
                    }}
                    className="hover:underline text-left"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={toggleMenu}
                    className="hover:underline"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={toggleMenu}
                    className="hover:underline"
                  >
                    Register
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Spacer */}
      <div className="h-15 md:h-15" />
    </>
  );
};

export default Header;
