import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged, getAuth } from "firebase/auth";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer"; 
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import NuevoEntrenamiento from "./pages/NuevoEntrenamiento";
import ProtectedRoute from "./components/ProtectedRoute";
import ThemeToggle from "./components/ThemeToggle";
import Welcome from "./pages/Welcome";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-lg text-gray-600 dark:text-gray-200">
        Cargando...
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen flex flex-col justify-between bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white transition-all">
        {/*Navbar solo si el usuario está logueado*/}
        {user && <Navbar />}

        {/*Contenido principal*/}
        <div className="flex flex-col items-center justify-center p-4 pt-20 sm:pt-24">
          <Routes>
            {/*Página pública inicial*/}
            <Route path="/" element={user ? <Navigate to="/welcome" /> : <Home />} />

            {/*Páginas públicas*/}
            <Route
              path="/login"
              element={user ? <Navigate to="/welcome" /> : <Login />}
            />
            <Route
              path="/register"
              element={user ? <Navigate to="/welcome" /> : <Register />}
            />

            {/*Página de bienvenida*/}
            <Route
              path="/welcome"
              element={
                <ProtectedRoute>
                  <Welcome />
                </ProtectedRoute>
              }
            />

            {/*Historial*/}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/*Nuevo entrenamiento o editar entrenamiento*/}
            <Route
              path="/nuevo-entrenamiento"
              element={
                <ProtectedRoute>
                  <NuevoEntrenamiento />
                </ProtectedRoute>
              }
            />

            {/*Rutas inválidas*/}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>

        {/*Botón de modo oscuro y footer*/}
        <div className="fixed bottom-4 right-4 z-50">
          <ThemeToggle />
        </div>
        <Footer /> {}
      </div>
    </Router>
  );
}
