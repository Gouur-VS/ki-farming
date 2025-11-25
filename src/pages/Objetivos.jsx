import React, { useState } from "react";
import FuerzaRendimiento from "./objetivos/FuerzaRendimiento";
import ComposicionCorporal from "./objetivos/ComposicionCorporal";
import Nutricional from "./objetivos/Nutricional";

export default function Objetivos() {
  const [tabActivo, setTabActivo] = useState("fuerza");

  return (
    <div className="min-h-screen px-4 py-20 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 transition-all duration-500">
      <h1 className="text-4xl font-extrabold text-purple-500 text-center mb-10">
        🎯 Objetivos
      </h1>
      {/*Tabs*/}
      <div className="flex justify-center space-x-4 mb-6">
        <button
          className={`px-4 py-2 rounded-full font-semibold transition ${
            tabActivo === "fuerza"
              ? "bg-purple-600 text-white"
              : "bg-gray-200 dark:bg-gray-800"
          }`}
          onClick={() => setTabActivo("fuerza")}
        >
          🏋️ Fuerza / Rendimiento
        </button>

        <button
          className={`px-4 py-2 rounded-full font-semibold transition ${
            tabActivo === "composicion"
              ? "bg-purple-600 text-white"
              : "bg-gray-200 dark:bg-gray-800"
          }`}
          onClick={() => setTabActivo("composicion")}
        >
          📊 Composición Corporal
        </button>

        <button
          className={`px-4 py-2 rounded-full font-semibold transition ${
            tabActivo === "nutricional"
              ? "bg-purple-600 text-white"
              : "bg-gray-200 dark:bg-gray-800"
          }`}
          onClick={() => setTabActivo("nutricional")}
        >
          🍽️ Nutricional
        </button>
      </div>

      {/*Contenido dinámico*/}
      <div className="max-w-5xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
        {tabActivo === "fuerza" && <FuerzaRendimiento />}
        {tabActivo === "composicion" && <ComposicionCorporal />}
        {tabActivo === "nutricional" && <Nutricional />}
      </div>
    </div>
  );
}
