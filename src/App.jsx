import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import NuevoEntrenamiento from "./pages/NuevoEntrenamiento";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import ThemeToggle from "./components/ThemeToggle";
import Welcome from "./pages/Welcome";
import Progreso from "./pages/Progreso";
import { AuthProvider } from "./context/AuthContext";
import Objetivos from "./pages/Objetivos";
import Ayuda from "./pages/Ayuda";

export default function App() {

  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col justify-between bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white transition-all">

          {/*Navbar solo si el usuario está logueado*/}
          <Navbar />

          <div className="flex flex-col items-center justify-center p-4 pt-20 sm:pt-24">
            <Routes>
              <Route path="/" element={
                <PublicRoute>
                  <Home />
                </PublicRoute>
              }/>

              <Route path="/login" element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }/>

              <Route path="/register" element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }/>

              <Route
                path="/welcome"
                element={
                  <ProtectedRoute>
                    <Welcome />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/nuevo-entrenamiento"
                element={
                  <ProtectedRoute>
                    <NuevoEntrenamiento />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/progreso"
                element={
                  <ProtectedRoute>
                    <Progreso />
                  </ProtectedRoute>
                }
              />
              
             <Route
               path="/objetivos"
                element={
                  <ProtectedRoute>
                   <Objetivos />
                 </ProtectedRoute>
                }
              />

              <Route 
              path="/ayuda" 
                element={
                <ProtectedRoute>
                 <Ayuda />
                </ProtectedRoute>
              } />
              
              {/*Rutas incorrectas*/}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>

          <div className="fixed bottom-4 right-4 z-50">
            <ThemeToggle />
          </div>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}
