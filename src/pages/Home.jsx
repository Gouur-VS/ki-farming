import React from "react";
import { useNavigate } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";
import PageTransition from "../components/PageTransition";

export default function Home() {
  const navigate = useNavigate();

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-all duration-500">
        <ThemeToggle />
        <h1 className="text-5xl font-bold text-violet-600 dark:text-violet-400 mb-6">
          Ki Farming 💪
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 text-center max-w-md">
          Tu aplicación para registrar tus entrenamientos, medir tu
          progreso y alcanzar tus objetivos.
        </p>

        <div className="flex gap-4">
          <button
            onClick={() => navigate("/login")}
            className="bg-violet-500 hover:bg-violet-600 text-white px-6 py-3 rounded-lg transition"
          >
            Iniciar sesión
          </button>
          <button
            onClick={() => navigate("/register")}
            className="bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 px-6 py-3 rounded-lg transition"
          >
            Registrarse
          </button>
        </div>
      </div>
    </PageTransition>
  );
}
