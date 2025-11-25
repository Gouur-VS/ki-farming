import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const [darkMode, setDarkMode] = useState(() => {
  /*Lee el tema guardado del localStorage*/
    const savedTheme = localStorage.getItem("theme");
    return savedTheme === "dark";
  });

  /*Aplica el tema cuando cambia el estado o al cargar la app*/
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  return (
    <button
      onClick={() => setDarkMode(!darkMode)}
      className="fixed bottom-6 right-6 bg-violet-500 dark:bg-violet-700 text-white p-3 rounded-full shadow-lg hover:scale-110 transition-all duration-300"
      aria-label="Cambiar tema"
    >
      {darkMode ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
