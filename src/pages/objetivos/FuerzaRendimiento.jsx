import React, { useState, useEffect } from "react";
import { getAuth } from "firebase/auth";
import { db } from "../../firebaseConfig";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
} from "firebase/firestore";
import Swal from "sweetalert2";
import { motion, AnimatePresence } from "framer-motion";
import PageTransition from "../../components/PageTransition";

export default function FuerzaRendimiento() {
  const [ejerciciosDisponibles, setEjerciciosDisponibles] = useState([]);
  const [ejercicioSeleccionado, setEjercicioSeleccionado] = useState("");
  const [pesoObjetivo, setPesoObjetivo] = useState("");
  const [fechaLimite, setFechaLimite] = useState("");
  const [objetivosCargados, setObjetivosCargados] = useState([]);
  const [objetivoSeleccionado, setObjetivoSeleccionado] = useState(null);
  const [objetivoAnalizando, setObjetivoAnalizando] = useState(null);
  const [entrenamientos, setEntrenamientos] = useState([]);
  const [analisis, setAnalisis] = useState(null);

  /*Cargar datos*/
  useEffect(() => {
    const cargarDatos = async () => {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;

      try {
        /*Entrenamientos*/
        const q = query(collection(db, "entrenamientos"), where("userId", "==", user.uid));
        const snapshot = await getDocs(q);
        const datos = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setEntrenamientos(datos);

        /*Ejercicios*/
        const ejerciciosSet = new Set();
        datos.forEach((entreno) => {
          (entreno.ejercicios || []).forEach((e) => ejerciciosSet.add(e.nombre));
        });
        setEjerciciosDisponibles([...ejerciciosSet]);

        /*Objetivos*/
        const qObj = query(collection(db, "objetivos"), where("userId", "==", user.uid));
        const objetivosSnap = await getDocs(qObj);
        setObjetivosCargados(objetivosSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        Swal.fire("❌ Error", "Hubo un problema al cargar los datos", "error");
      }
    };
    cargarDatos();
  }, []);

  /*Guardar nuevo objetivo*/
  const guardarObjetivo = async () => {
    if (!ejercicioSeleccionado || !pesoObjetivo || !fechaLimite) {
      return Swal.fire("⚠️ Campos incompletos", "Completa todos los campos", "warning");
    }

    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) return;

    const fechaCorregida = new Date(fechaLimite);

    const nuevoObjetivo = {
      userId: user.uid,
      ejercicio: ejercicioSeleccionado,
      pesoObjetivo: Number(pesoObjetivo),
      fechaLimite: Timestamp.fromDate(fechaCorregida),
      creadoEn: Timestamp.now(),
    };

    try {
      const docRef = await addDoc(collection(db, "objetivos"), nuevoObjetivo);
      setObjetivosCargados([...objetivosCargados, { ...nuevoObjetivo, id: docRef.id }]);
      Swal.fire("💾 Guardado", "Objetivo registrado correctamente", "success");
    } catch {
      Swal.fire("❌ Error", "No se pudo guardar el objetivo", "error");
    }
  };

  /*Editar*/
  const editarObjetivo = (objetivo) => {
    setEjercicioSeleccionado(objetivo.ejercicio);
    setPesoObjetivo(objetivo.pesoObjetivo);
    setFechaLimite(objetivo.fechaLimite?.toDate()?.toISOString().split("T")[0] || "");
    setObjetivoSeleccionado(objetivo);
    setObjetivoAnalizando(null);
  };

  /*Actualizar*/
  const actualizarObjetivo = async () => {
    if (!objetivoSeleccionado) return;
    const fechaCorregida = new Date(fechaLimite);

    try {
      await updateDoc(doc(db, "objetivos", objetivoSeleccionado.id), {
        ejercicio: ejercicioSeleccionado,
        pesoObjetivo: Number(pesoObjetivo),
        fechaLimite: Timestamp.fromDate(fechaCorregida),
      });

      setObjetivosCargados(objetivosCargados.map((obj) =>
        obj.id === objetivoSeleccionado.id
          ? { ...obj, ejercicio: ejercicioSeleccionado, pesoObjetivo, fechaLimite: Timestamp.fromDate(fechaCorregida) }
          : obj
      ));

      setObjetivoSeleccionado(null);
      Swal.fire("🛠️ Actualizado", "Objetivo modificado correctamente", "success");
    } catch {
      Swal.fire("❌ Error", "No se pudo actualizar el objetivo", "error");
    }
  };

  /*Eliminar*/
  const eliminarObjetivo = async (id) => {
    const confirmacion = await Swal.fire({
      title: "Eliminar objetivo",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sí, eliminar",
    });

    if (!confirmacion.isConfirmed) return;

    await deleteDoc(doc(db, "objetivos", id));
    setObjetivosCargados(objetivosCargados.filter((obj) => obj.id !== id));
    setAnalisis(null);
    setObjetivoAnalizando(null);

    Swal.fire("🗑 Eliminado", "Objetivo eliminado exitosamente", "success");
  };

  /*Análisis*/
  const verAnalisis = (objetivo) => {
    setObjetivoAnalizando(objetivo);
    let registros = [];

    entrenamientos.forEach((entreno) => {
      (entreno.ejercicios || []).forEach((e) => {
        if (e.nombre === objetivo.ejercicio) {
          e.series.forEach((s) => {
            registros.push({
              fecha: new Date(entreno.fecha.seconds * 1000),
              peso: Number(s.peso) || 0,
            });
          });
        }
      });
    });

    if (!registros.length)
      return Swal.fire("📉 Sin datos", "No hay registros para analizar este objetivo", "info");

    registros.sort((a, b) => a.fecha - b.fecha);
    const ultimo = registros[registros.length - 1];
    const progresoActual = Math.min(
      ((ultimo.peso / objetivo.pesoObjetivo) * 100).toFixed(1),
      100
    );
    const diasRestantes = Math.ceil((objetivo.fechaLimite.toDate() - new Date()) / (1000 * 60 * 60 * 24));

    setAnalisis({
      fechaUltimo: ultimo.fecha.toLocaleDateString(),
      pesoActual: ultimo.peso,
      progresoActual,
      diasRestantes,
    });
  };

  const getProgressColor = (p) => {
    if (p >= 100) return "bg-green-500";
    if (p >= 50) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col items-center justify-start text-gray-800 dark:text-gray-200 transition-colors duration-500">
        <div className="w-full max-w-5xl p-6 mt-8 bg-white dark:bg-gray-900 shadow-lg rounded-2xl">
          <h2 className="text-center text-3xl font-bold text-purple-500 mb-6">
            🏋️‍♂️ Fuerza y Rendimiento
          </h2>

          <select className="w-full p-2 mb-4 bg-gray-800 rounded" value={ejercicioSeleccionado} onChange={(e) => setEjercicioSeleccionado(e.target.value)}>
            <option value="">-- Seleccionar ejercicio --</option>
            {ejerciciosDisponibles.map((nombre, i) => (
              <option key={i} value={nombre}>{nombre}</option>
            ))}
          </select>

          <input type="number" className="w-full p-2 mb-2 bg-gray-800 rounded" placeholder="Peso objetivo (kg)" value={pesoObjetivo} onChange={(e) => setPesoObjetivo(e.target.value)} />
          <input type="date" className="w-full p-2 mb-4 bg-gray-800 rounded" value={fechaLimite} onChange={(e) => setFechaLimite(e.target.value)} />

          {objetivoSeleccionado ? (
            <button className="w-full bg-blue-600 py-2 rounded-lg mb-4" onClick={actualizarObjetivo}>🔁 Actualizar</button>
          ) : (
            <button className="w-full bg-purple-600 py-2 rounded-lg mb-4" onClick={guardarObjetivo}>💾 Guardar objetivo</button>
          )}

          {/*Listado de objetivos*/}
          <h3 className="text-lg font-semibold mb-2">🎯 Tus objetivos</h3>
          {objetivosCargados.length > 0 ? (
            objetivosCargados.map((obj) => (
              <motion.div key={obj.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-3 bg-gray-800 rounded-lg mb-3 text-sm shadow">
                <p>
                  <b>{obj.ejercicio}</b> - {obj.pesoObjetivo} kg antes del{" "}
                  {obj.fechaLimite?.toDate ? obj.fechaLimite.toDate().toLocaleDateString() : "Sin fecha"}
                </p>

                <div className="mt-2 flex gap-2">
                  <button className="bg-blue-500 text-xs px-2 py-1 rounded" onClick={() => editarObjetivo(obj)}>✏️ Editar</button>
                  <button className="bg-red-500 text-xs px-2 py-1 rounded" onClick={() => eliminarObjetivo(obj.id)}>🗑 Eliminar</button>
                  <button className="bg-green-500 text-xs px-2 py-1 rounded" onClick={() => verAnalisis(obj)}>📊 Ver análisis</button>
                </div>

                {/*Análisis*/}
                <AnimatePresence>
                  {objetivoAnalizando?.id === obj.id && analisis && (
                    <motion.div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <motion.div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-lg w-full max-w-md"
                        initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}>

                        <h4 className="font-semibold text-purple-500 text-center mb-4">📈 Análisis</h4>
                        <p>📆 Último registro: {analisis.fechaUltimo}</p>
                        <p>💪 Peso actual: {analisis.pesoActual} kg</p>

                        {/*Barra de progreso*/}
                        <div className="mt-3">
                          <div className="flex justify-between text-xs mb-1">
                            <span>🔥 Progreso</span>
                            <span>{analisis.progresoActual}%</span>
                          </div>
                          <div className="w-full bg-gray-700 rounded-full h-2.5">
                            <div
                              className={`h-2.5 rounded-full transition-all duration-700 ${getProgressColor(analisis.progresoActual)}`}
                              style={{ width: `${analisis.progresoActual}%` }}
                            ></div>
                          </div>
                          <p className="text-xs mt-1">
                            {analisis.progresoActual >= 100 ? "🌟 ¡Objetivo alcanzado!" : "➡️ Sigue trabajando para alcanzarlo!"}
                          </p>
                        </div>

                        <p className="mt-2">⏳ Días restantes: <b>{analisis.diasRestantes}</b></p>

                        <div className="flex justify-end mt-4">
                          <button className="px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded-md"
                            onClick={() => setObjetivoAnalizando(null)}>Cerrar</button>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))
          ) : (
            <p className="text-gray-400">No tenés objetivos aún.</p>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
