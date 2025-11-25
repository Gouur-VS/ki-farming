import React, { useState, useEffect } from "react";
import { getAuth } from "firebase/auth";
import { db } from "../firebaseConfig";
import {
  addDoc,
  updateDoc,
  collection,
  doc,
  Timestamp,
  getDocs,
} from "firebase/firestore";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function NuevoEntrenamiento() {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = getAuth();

  const entrenamientoExistente = location.state?.entrenamiento || null;

  const [isEditing, setIsEditing] = useState(false);
  const [entrenamientoId, setEntrenamientoId] = useState(null);
  const [fecha, setFecha] = useState("");
  const [nombre, setNombre] = useState("");
  const [ejercicios, setEjercicios] = useState([
    { nombre: "", series: [{ reps: "", peso: "" }] },
  ]);
  const [loading, setLoading] = useState(true);

  /*Cargar entrenamiento existente*/
  useEffect(() => {
    if (entrenamientoExistente) {
      setIsEditing(true);
      setEntrenamientoId(entrenamientoExistente.id);

      /*Manejar fecha (Timestamp, string o Date)*/
      let fechaFormateada = "";
      const f = entrenamientoExistente.fecha;

      if (f) {
        if (typeof f.toDate === "function") {
          fechaFormateada = f.toDate().toISOString().split("T")[0];
        } else if (f.seconds) {
          fechaFormateada = new Date(f.seconds * 1000)
            .toISOString()
            .split("T")[0];
        } else {
          fechaFormateada = new Date(f).toISOString().split("T")[0];
        }
      }

      setFecha(fechaFormateada);
      setNombre(entrenamientoExistente.nombre || "");
      setEjercicios(entrenamientoExistente.ejercicios || [
        { nombre: "", series: [{ reps: "", peso: "" }] },
      ]);
      setLoading(false);
    } else {
      /*Nuevo entrenamiento*/
      setLoading(false);
      setIsEditing(false);
    }
  }, [entrenamientoExistente]);

  /*Añadir ejercicio*/
  const handleAddEjercicio = () => {
    setEjercicios((prev) => [
      ...prev,
      { nombre: "", series: [{ reps: "", peso: "" }] },
    ]);
  };

  /*Añadir serie*/
  const handleAddSerie = (idx) => {
    const nuevos = [...ejercicios];
    nuevos[idx].series.push({ reps: "", peso: "" });
    setEjercicios(nuevos);
  };

  /*Cambiar datos*/
  const handleChange = (index, serieIndex, field, value) => {
    const nuevos = JSON.parse(JSON.stringify(ejercicios));
    if (serieIndex === null) {
      nuevos[index][field] = value;
    } else {
      nuevos[index].series[serieIndex][field] = value;
    }
    setEjercicios(nuevos);
  };

  /*Eliminar ejercicio*/
  const handleEliminarEjercicio = (index) => {
    setEjercicios((prev) => prev.filter((_, i) => i !== index));
  };

  /*Generar nombre automático para entrenamiento sin nombre*/
  const generarNombreSecuencial = async (userId) => {
    try {
      const q = collection(db, "entrenamientos");
      const snapshot = await getDocs(q);
      const docsUsuario = snapshot.docs.filter(
        (doc) => doc.data().userId === userId
      );
      return `Entrenamiento ${docsUsuario.length + 1}`;
    } catch (error) {
      console.error("Error generando nombre:", error);
      return "Entrenamiento";
    }
  };

  /*Guardar o actualizar entrenamiento*/
  const handleGuardar = async () => {
    const user = auth.currentUser;
    if (!user) {
      Swal.fire("⚠️ Atención", "Debes iniciar sesión.", "warning");
      return;
    }

    if (!fecha) {
      Swal.fire("⚠️ Atención", "Seleccioná una fecha.", "warning");
      return;
    }

    /*Validar ejercicios*/
    const ejerciciosValidos = ejercicios
      .map((e) => ({
        nombre: (e.nombre || "").trim(),
        series: (e.series || []).filter(
          (s) =>
            (String(s.reps || "").trim() !== "" ||
              String(s.peso || "").trim() !== "")
        ),
      }))
      .filter((e) => e.nombre !== "" && e.series.length > 0);

    if (ejerciciosValidos.length === 0) {
      Swal.fire("⚠️ Atención", "Agregá al menos un ejercicio válido.", "warning");
      return;
    }

    try {
      let nombreFinal = nombre.trim();
      if (!nombreFinal) {
        nombreFinal = await generarNombreSecuencial(user.uid);
      }

      const docData = {
        userId: user.uid,
        nombre: nombreFinal,
        fecha: Timestamp.fromDate(new Date(fecha + "T00:00:00")),
        ejercicios: ejerciciosValidos,
        actualizadoEn: Timestamp.now(),
      };

      if (isEditing && entrenamientoId) {
        await updateDoc(doc(db, "entrenamientos", entrenamientoId), docData);
        Swal.fire("✅ Actualizado", "Entrenamiento editado correctamente.", "success");
      } else {
        await addDoc(collection(db, "entrenamientos"), {
          ...docData,
          creadoEn: Timestamp.now(),
        });
        Swal.fire("✅ Guardado", "Entrenamiento registrado correctamente.", "success");
      }

      navigate("/dashboard");
    } catch (error) {
      console.error("Error al guardar:", error);
      Swal.fire("❌ Error", "Ocurrió un error al guardar el entrenamiento.", "error");
    }
  };

  /*Cancelar lleva al inicio*/
  const handleCancelar = () => navigate("/welcome");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Cargando...
      </div>
    );
  }

  /*Render*/
return (
  <div className="min-h-screen flex flex-col items-center justify-start px-4 py-24 text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 transition-all duration-500">
    {/*Título*/}
    <h1 className="text-4xl font-extrabold text-center mb-10 text-purple-500">
      {isEditing ? "✏️ Editar Entrenamiento" : "🏋️ Nuevo Entrenamiento"}
    </h1>

    <div className="w-full max-w-2xl bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
      <label className="block mb-2 font-semibold">Nombre (opcional)</label>
      <input
        type="text"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        placeholder="Ej: Día de piernas"
        className="w-full mb-4 px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700"
      />

      <label className="block mb-2 font-semibold">Fecha</label>
      <input
        type="date"
        value={fecha}
        onChange={(e) => setFecha(e.target.value)}
        className="w-full mb-4 px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700"
      />

      {ejercicios.map((e, i) => (
        <div
          key={i}
          className="mb-6 p-4 border rounded-lg bg-gray-50 dark:bg-gray-900/60 border-gray-300 dark:border-gray-700"
        >
          <div className="flex justify-between items-center mb-2">
            <strong>Ejercicio {i + 1}</strong>
            <button
              onClick={() => handleEliminarEjercicio(i)}
              className="text-red-500 flex items-center gap-1 hover:text-red-400 transition"
            >
              ❌ <span className="text-sm">Eliminar</span>
            </button>
          </div>

          <input
            type="text"
            placeholder="Nombre del ejercicio"
            value={e.nombre}
            onChange={(ev) => handleChange(i, null, "nombre", ev.target.value)}
            className="w-full mb-2 px-2 py-1 rounded bg-gray-100 dark:bg-gray-800"
          />

          {e.series.map((s, j) => (
            <div key={j} className="flex gap-2 mb-2">
              <input
                type="number"
                placeholder="Reps"
                value={s.reps}
                onChange={(ev) => handleChange(i, j, "reps", ev.target.value)}
                className="w-1/2 px-2 py-1 rounded bg-gray-100 dark:bg-gray-800"
              />
              <input
                type="number"
                placeholder="Peso (kg)"
                value={s.peso}
                onChange={(ev) => handleChange(i, j, "peso", ev.target.value)}
                className="w-1/2 px-2 py-1 rounded bg-gray-100 dark:bg-gray-800"
              />
            </div>
          ))}

          <button
            onClick={() => handleAddSerie(i)}
            className="text-purple-500 text-sm hover:text-purple-400 transition"
          >
            ➕ Añadir serie
          </button>
        </div>
      ))}

      <button
        onClick={handleAddEjercicio}
        className="w-full text-purple-500 font-medium mb-4 hover:text-purple-400 transition"
      >
        ➕ Añadir otro ejercicio
      </button>

      <div className="flex justify-end gap-3">
        <button
          onClick={handleCancelar}
          className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500 transition"
        >
          Cancelar
        </button>
        <button
          onClick={handleGuardar}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded transition"
        >
          Guardar
        </button>
      </div>
    </div>
  </div>
);
}
