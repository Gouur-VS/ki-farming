import React, { useState } from "react";

export default function EntrenamientoForm({ onSave, onCancel }) {
  const [fecha, setFecha] = useState("");
  const [ejercicios, setEjercicios] = useState([]);
  const [nuevoEjercicio, setNuevoEjercicio] = useState({
    nombre: "",
    series: [],
    unidad: "kg",
  });
  const [serie, setSerie] = useState({ reps: "", carga: "" });

  const handleAgregarSerie = () => {
    if (serie.reps && serie.carga) {
      setNuevoEjercicio({
        ...nuevoEjercicio,
        series: [...nuevoEjercicio.series, serie],
      });
      setSerie({ reps: "", carga: "" });
    }
  };

  const handleAgregarEjercicio = () => {
    if (nuevoEjercicio.nombre && nuevoEjercicio.series.length > 0) {
      setEjercicios([...ejercicios, nuevoEjercicio]);
      setNuevoEjercicio({ nombre: "", series: [], unidad: "kg" });
    }
  };

  const handleGuardar = (e) => {
    e.preventDefault();
    if (!fecha || ejercicios.length === 0) {
      alert("Completa la fecha y al menos un ejercicio con series.");
      return;
    }

    onSave({ fecha, ejercicios });
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg max-w-xl mx-auto">
      <h2 className="text-2xl font-bold text-violet-600 dark:text-violet-400 mb-4">
        Registrar entrenamiento
      </h2>

      <form onSubmit={handleGuardar} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Fecha</label>
          <input
            type="date"
            className="w-full p-2 rounded bg-gray-100 dark:bg-gray-700 outline-none"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Nombre del ejercicio
          </label>
          <input
            type="text"
            placeholder="Ej: Press banca"
            className="w-full p-2 rounded bg-gray-100 dark:bg-gray-700 outline-none"
            value={nuevoEjercicio.nombre}
            onChange={(e) =>
              setNuevoEjercicio({ ...nuevoEjercicio, nombre: e.target.value })
            }
          />
        </div>

        <div className="flex gap-2 items-center">
          <input
            type="number"
            placeholder="Reps"
            className="w-1/2 p-2 rounded bg-gray-100 dark:bg-gray-700 outline-none"
            value={serie.reps}
            onChange={(e) => setSerie({ ...serie, reps: e.target.value })}
          />
          <input
            type="number"
            placeholder="Carga"
            className="w-1/2 p-2 rounded bg-gray-100 dark:bg-gray-700 outline-none"
            value={serie.carga}
            onChange={(e) => setSerie({ ...serie, carga: e.target.value })}
          />
          <button
            type="button"
            onClick={handleAgregarSerie}
            className="bg-violet-500 hover:bg-violet-600 text-white px-3 py-2 rounded-lg"
          >
            ➕
          </button>
        </div>

        {nuevoEjercicio.series.length > 0 && (
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Series agregadas:{" "}
            {nuevoEjercicio.series
              .map((s, i) => `${s.reps}x${s.carga}${nuevoEjercicio.unidad}`)
              .join(", ")}
          </p>
        )}

        <button
          type="button"
          onClick={handleAgregarEjercicio}
          className="w-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100 py-2 rounded-lg"
        >
          ➕ Añadir otro ejercicio
        </button>

        <div className="flex justify-between mt-6">
          <button
            type="submit"
            className="bg-violet-500 hover:bg-violet-600 text-white py-2 px-4 rounded-lg"
          >
            💾 Guardar entrenamiento
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg"
          >
            ❌ Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
