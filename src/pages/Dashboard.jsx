import React, { useState, useEffect } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { db } from "../firebaseConfig";
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
  orderBy,
} from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import PageTransition from "../components/PageTransition";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [entrenamientos, setEntrenamientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mostrarDetalle, setMostrarDetalle] = useState(null);

  const auth = getAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (userAuth) => {
      if (userAuth) {
        setUser(userAuth);
        cargarEntrenamientos(userAuth.uid);
      } else {
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const cargarEntrenamientos = async (userId) => {
    try {
      setLoading(true);
      const q = query(
        collection(db, "entrenamientos"),
        where("userId", "==", userId),
        orderBy("fecha", "desc")
      );
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setEntrenamientos(data);
    } catch (error) {
      console.error("Error al cargar entrenamientos:", error);
      Swal.fire("❌ Error", "No se pudieron cargar los entrenamientos", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarEntrenamiento = async (id) => {
    const confirmacion = await Swal.fire({
      title: "¿Eliminar entrenamiento?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (confirmacion.isConfirmed) {
      try {
        await deleteDoc(doc(db, "entrenamientos", id));
        setEntrenamientos((prev) => prev.filter((e) => e.id !== id));
        setMostrarDetalle(null);
        Swal.fire("✅ Eliminado", "El entrenamiento fue eliminado correctamente.", "success");
      } catch (error) {
        console.error("Error al eliminar:", error);
        Swal.fire("❌ Error", "No se pudo eliminar el entrenamiento.", "error");
      }
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col items-center justify-start text-gray-800 dark:text-gray-200 transition-colors duration-500">
        <div className="w-full max-w-5xl p-6 mt-8 bg-white dark:bg-gray-900 shadow-lg rounded-2xl">
          <h1 className="text-3xl font-bold text-center mb-6 text-purple-500">
            💪 Mis Entrenamientos
          </h1>

          {loading ? (
            <p className="text-center">Cargando...</p>
          ) : entrenamientos.length === 0 ? (
            <p className="text-center mb-4">
              Aún no has registrado ningún entrenamiento.
            </p>
          ) : (
            <ul className="space-y-3">
              {entrenamientos.map((ent) => (
                <motion.li
                  key={ent.id}
                  className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg shadow-sm cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                  onClick={() => setMostrarDetalle(ent)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <strong>📛 {ent.nombre || "Sin nombre"}</strong> —{" "}
                  <strong>📅 {ent.fecha.toDate().toLocaleDateString()}</strong>
                  <br />
                  <span className="text-sm opacity-80">
                    {ent.ejercicios.length} ejercicio(s)
                  </span>
                </motion.li>
              ))}
            </ul>
          )}
        </div>

        {/*Detalle*/}
        <AnimatePresence>
          {mostrarDetalle && (
            <motion.div
              className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-lg w-full max-w-2xl overflow-y-auto max-h-[90vh]"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
              >
                <h2 className="text-xl font-semibold mb-4 text-purple-500 text-center">
                  🏋️ {mostrarDetalle.nombre || "Entrenamiento sin nombre"}
                </h2>

                {mostrarDetalle.ejercicios.map((ejer, i) => (
                  <div
                    key={i}
                    className="mb-5 p-3 border border-gray-300 dark:border-gray-700 rounded-lg"
                  >
                    <p className="font-semibold mb-2">💪 {ejer.nombre}</p>
                    {ejer.series.map((serie, j) => (
                      <p key={j} className="text-sm mb-1">
                        Serie {j + 1}: {serie.reps} reps — {serie.peso} kg
                      </p>
                    ))}
                  </div>
                ))}

                <div className="flex justify-between mt-4">
                  <button
                    onClick={() =>
                      handleEliminarEntrenamiento(mostrarDetalle.id)
                    }
                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md"
                  >
                    Eliminar
                  </button>
                  <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setMostrarDetalle(null);
                      navigate("/nuevo-entrenamiento", {
                        state: { entrenamiento: mostrarDetalle },
                      });
          }}
                   className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-md">
                     Editar
                    </button>
                    <button
                      onClick={() => setMostrarDetalle(null)}
                      className="px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded-md"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
