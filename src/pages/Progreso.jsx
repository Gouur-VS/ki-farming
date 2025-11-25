import React, { useState, useEffect } from "react";
import { getAuth } from "firebase/auth";
import { db } from "../firebaseConfig";
import { collection, query, where, getDocs } from "firebase/firestore";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function Progreso() {
  const [loading, setLoading] = useState(true);
  const [entrenamientos, setEntrenamientos] = useState([]);
  const [ejerciciosDisponibles, setEjerciciosDisponibles] = useState([]);
  const [ejercicioSeleccionado, setEjercicioSeleccionado] = useState("");
  const [estadisticas, setEstadisticas] = useState(null);
  const [datosGrafico, setDatosGrafico] = useState([]);
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [filtroRapido, setFiltroRapido] = useState("todo");

  useEffect(() => {
    const cargarEntrenamientos = async () => {
      const auth = getAuth();
      const user = auth.currentUser;

      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const q = query(
          collection(db, "entrenamientos"),
          where("userId", "==", user.uid)
        );
        const snapshot = await getDocs(q);

        const datos = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setEntrenamientos(datos);

        /*Ejercicio*/
        const nombres = [];
        datos.forEach((entreno) => {
          (entreno.ejercicios || []).forEach((e) => {
            if (e.nombre && !nombres.includes(e.nombre)) {
              nombres.push(e.nombre);
            }
          });
        });
        setEjerciciosDisponibles(nombres);
      } catch (error) {
        console.error("Error al cargar entrenamientos:", error);
      } finally {
        setLoading(false);
      }
    };

    cargarEntrenamientos();
  }, []);

  /*Filtro rápido*/
  const aplicarFiltroRapido = () => {
    if (!ejercicioSeleccionado) return;

    let desde = null;
    const hoy = new Date();

    switch (filtroRapido) {
      case "1semana":
        desde = new Date(hoy.setDate(hoy.getDate() - 7));
        break;
      case "1mes":
        desde = new Date(hoy.setMonth(hoy.getMonth() - 1));
        break;
      case "3meses":
        desde = new Date(hoy.setMonth(hoy.getMonth() - 3));
        break;
      default:
        desde = null;
    }
    setFechaInicio(desde ? desde.toISOString().split("T")[0] : "");
    setFechaFin(new Date().toISOString().split("T")[0]);
  };

  /*Analisis*/
  const analizarProgreso = () => {
    if (!ejercicioSeleccionado) return;

    try {
      let registros = [];

      entrenamientos.forEach((entreno) => {
        if (!entreno.fecha) return;
        const fechaEntreno = new Date(entreno.fecha.seconds * 1000);

        if (
          (fechaInicio && fechaEntreno < new Date(fechaInicio)) ||
          (fechaFin && fechaEntreno > new Date(fechaFin))
        )
          return;

        (entreno.ejercicios || []).forEach((e) => {
          if (e.nombre === ejercicioSeleccionado) {
            e.series.forEach((s) => {
              const reps = Number(s.reps) || 0;
              const peso = Number(s.peso) || 0;
              const rm = peso * (1 + reps / 30);

              registros.push({
                fecha: fechaEntreno.toLocaleDateString(),
                reps,
                peso,
                rm: Number(rm.toFixed(1)),
              });
            });
          }
        });
      });

      registros.sort((a, b) => {
        const da = new Date(a.fecha.split("/").reverse().join("-"));
        const db_ = new Date(b.fecha.split("/").reverse().join("-"));
        return da - db_;
      });

      if (registros.length === 0) {
        setEstadisticas(null);
        setDatosGrafico([]);
        return;
      }

      const primero = registros[0];
      const ultimo = registros[registros.length - 1];

      const mejoraPeso =
        primero.peso === 0
          ? "0.0"
          : (((ultimo.peso - primero.peso) / (primero.peso || 1)) * 100).toFixed(1);

      setEstadisticas({
        ultimoPeso: ultimo.peso,
        ultimoReps: ultimo.reps,
        mejorPeso: Math.max(...registros.map((r) => r.peso)),
        promedioReps: (
          registros.reduce((sum, r) => sum + (r.reps || 0), 0) /
          registros.length
        ).toFixed(1),
        mejorRM: Math.max(...registros.map((r) => r.rm)).toFixed(1),
        promedioRM: (
          registros.reduce((sum, r) => sum + (r.rm || 0), 0) / registros.length
        ).toFixed(1),
        primeraFecha: primero.fecha,
        ultimaFecha: ultimo.fecha,
        mejoraPeso,
        totalSeries: registros.length,
      });

      setDatosGrafico(registros);
    } catch (error) {
      console.error("Error analizando progreso:", error);
      setEstadisticas(null);
      setDatosGrafico([]);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-lg text-gray-600 dark:text-gray-200">
        Cargando entrenamientos...
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-20 text-gray-800 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 transition-all duration-500">
      <h1 className="text-4xl font-extrabold text-purple-500 text-center mb-10">
        📈 Progreso
      </h1>

      <div className="max-w-lg mx-auto">
        <label className="block mb-2 font-semibold">Elegir ejercicio</label>
        <select
          value={ejercicioSeleccionado}
          onChange={(e) => setEjercicioSeleccionado(e.target.value)}
          className="w-full p-2 mb-4 rounded-lg bg-gray-100 dark:bg-gray-800"
        >
          <option value="">-- Seleccionar --</option>
          {ejerciciosDisponibles.map((nombre, i) => (
            <option key={i} value={nombre}>
              {nombre}
            </option>
          ))}
        </select>

        {/*Selector rápido*/}
        <div className="mb-4">
          <label className="block font-semibold">Filtro rápido</label>
          <select
            value={filtroRapido}
            onChange={(e) => setFiltroRapido(e.target.value)}
            className="w-full p-2 rounded bg-gray-100 dark:bg-gray-800"
          >
            <option value="todo">Todo</option>
            <option value="1semana">Última semana</option>
            <option value="1mes">Último mes</option>
            <option value="3meses">Últimos 3 meses</option>
          </select>
          <button
            onClick={aplicarFiltroRapido}
            className="w-full mt-2 bg-blue-500 hover:bg-blue-600 text-white text-sm py-2 rounded-md transition"
          >
            Aplicar filtro rápido
          </button>
        </div>

        {/*Filtros manuales*/}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label>Desde:</label>
            <input
              type="date"
              className="w-full p-2 rounded bg-gray-100 dark:bg-gray-800"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
            />
          </div>
          <div>
            <label>Hasta:</label>
            <input
              type="date"
              className="w-full p-2 rounded bg-gray-100 dark:bg-gray-800"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
            />
          </div>
        </div>

        <button
          onClick={analizarProgreso}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg transition"
        >
          Analizar Progreso
        </button>
      </div>

      {/*Resultados*/}
      {estadisticas && (
        <div className="max-w-xl mx-auto mt-10 p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
          <h2 className="text-xl font-bold mb-4">📊 Resultados</h2>
          <p>
            📆 Desde <b>{estadisticas.primeraFecha}</b> hasta{" "}
            <b>{estadisticas.ultimaFecha}</b>
          </p>
          <p>
            💪 Último registro: {estadisticas.ultimoReps} reps –{" "}
            {estadisticas.ultimoPeso} kg
          </p>
          <p>
            🔥 Mejor peso registrado: <b>{estadisticas.mejorPeso} kg</b>
          </p>
          <p>📉 Promedio repeticiones: {estadisticas.promedioReps} reps</p>
          <p>🧠 Promedio estimado de 1RM: <b>{estadisticas.promedioRM} kg</b></p>
          <p>🏋️‍♂️ Máximo 1RM estimado: <b>{estadisticas.mejorRM} kg</b></p>
          <p>
            📈 <b>Mejora de fuerza: {estadisticas.mejoraPeso}%</b>{" "}
            {Number(estadisticas.mejoraPeso) > 0
              ? "🔥 Excelente evolución!"
              : "🙌 Sigamos trabajando!"}
          </p>
        </div>
      )}

      {/*Gráfico*/}
      {datosGrafico.length > 0 && (
        <div className="mt-10 w-full max-w-6xl mx-auto p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
          <h2 className="text-xl font-bold text-center mb-4">📉 Evolución</h2>
          <div
            style={{
              width: "100%",
              minHeight: "320px",
              maxHeight: "700px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <ResponsiveContainer
              width="100%"
              debounce={50}
              aspect={window.innerWidth < 768 ? 1.3 : 2}
            >
              <LineChart
                data={datosGrafico}
                margin={{ top: 10, right: 20, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="fecha" />
                <YAxis />
                <Tooltip
                  contentStyle={{
                    backgroundColor: document.documentElement.classList.contains(
                      "dark"
                    )
                      ? "#111827"
                      : "#FFFFFF",
                    color: document.documentElement.classList.contains("dark")
                      ? "#F3F4F6"
                      : "#111827",
                    borderRadius: "8px",
                  }}
                />
                <Legend />

                {/*Línea de peso*/}
                <Line
                  type="monotone"
                  dataKey="peso"
                  stroke="#3B82F6"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 8 }}
                />

                {/*Línea de repeticiones*/}
                <Line
                  type="monotone"
                  dataKey="reps"
                  stroke="#22C55E"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />

                {/*Línea de 1RM*/}
                <Line
                  type="monotone"
                  dataKey="rm"
                  stroke="#F97316"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  isAnimationActive={true}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {!estadisticas && ejercicioSeleccionado && (
        <p className="text-center mt-4">
          No hay datos suficientes aún para este filtro.
        </p>
      )}
    </div>
  );
}
