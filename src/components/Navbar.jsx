// src/components/Navbar.jsx
import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAuth, signOut } from "firebase/auth";
import {
  FaDumbbell,
  FaHome,
  FaPlusCircle,
  FaListUl,
  FaSignOutAlt,
  FaBars,
} from "react-icons/fa";
import Swal from "sweetalert2";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const auth = getAuth();
  const menuRef = useRef();

  const handleLogout = async () => {
    const confirmLogout = await Swal.fire({
      title: "¿Cerrar sesión?",
      text: "Tu sesión actual se cerrará.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#8b5cf6",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sí, salir",
      cancelButtonText: "Cancelar",
    });

    if (confirmLogout.isConfirmed) {
      await signOut(auth);
      navigate("/");
      Swal.fire("Sesión cerrada", "Has salido correctamente.", "success");
    }
  };

  // Cierra el menú si se hace click afuera
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-gray-900/90 backdrop-blur-md shadow-md border-b border-gray-800 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 py-3">
        {/*Logo*/}
        <Link
          to="/welcome"
          className="flex items-center gap-2 text-purple-500 font-bold text-lg hover:text-purple-400 transition"
        >
          <FaDumbbell className="text-2xl" />
          <span>Ki Farming</span>
        </Link>

        {/*Menú*/}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={`text-xl p-3 rounded-full transition-all duration-200 ${
              menuOpen
                ? "bg-purple-600 text-white shadow-lg shadow-purple-500/30"
                : "hover:bg-gray-800 text-gray-200"
            }`}
            title="Menú"
          >
            <FaBars />
          </button>

          {/*Menú desplegable*/}
          {menuOpen && (
            <div
              className="absolute right-0 mt-3 w-56 bg-gray-900/95 backdrop-blur-lg 
              border border-gray-700/60 rounded-xl shadow-xl py-2 z-50
              animate-fadeSlide"
            >
              <Link
                to="/welcome"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-gray-200 hover:bg-gray-800 transition"
              >
                <FaHome className="text-purple-400" /> Inicio
              </Link>

              <Link
                to="/nuevo-entrenamiento"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-gray-200 hover:bg-gray-800 transition"
              >
                <FaPlusCircle className="text-purple-400" /> Nuevo entrenamiento
              </Link>

              <Link
                to="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-gray-200 hover:bg-gray-800 transition"
              >
                <FaListUl className="text-purple-400" /> Historial
              </Link>

              <hr className="border-gray-700 my-2" />

              <button
                onClick={() => {
                  setMenuOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-red-500 hover:bg-gray-800 transition"
              >
                <FaSignOutAlt /> Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
