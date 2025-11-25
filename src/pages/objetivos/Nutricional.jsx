import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { db } from "../../firebaseConfig";
import { getAuth } from "firebase/auth";
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  Timestamp,
} from "firebase/firestore";

export default function Nutricional() {
  const [ultimaMedicion, setUltimaMedicion] = useState(null);
  const [registro, setRegistro] = useState({
    calorias: "",
    proteinas: "",
    carbohidratos: "",
    grasas: "",
    comida: "",
  });
  const [historial, setHistorial] = useState([]);
  const [dietaSeleccionada, setDietaSeleccionada] = useState(null);
  const [sugerencias, setSugerencias] = useState(null);
  const [fechaSeleccionada, setFechaSeleccionada] = useState(
    new Date().toISOString().split("T")[0]
  );

  const auth = getAuth();

  const dietas = [
    { nombre: "Cetogénica (Keto)", p: 0.2, c: 0.07, g: 0.73, descripcion: "Alta en grasas saludables y muy baja en carbohidratos, promueve cetosis." },
    { nombre: "Balanceada", p: 0.23, c: 0.52, g: 0.25, descripcion: "Distribución clásica ideal para bienestar general y rendimiento." },
    { nombre: "Alta en carbohidratos", p: 0.18, c: 0.65, g: 0.17, descripcion: "Recomendada para atletas y alto gasto energético." },
    { nombre: "Alta en proteínas", p: 0.35, c: 0.35, g: 0.3, descripcion: "Ideal para ganancia muscular y recomposición corporal." },
    { nombre: "Mediterránea", p: 0.18, c: 0.48, g: 0.34, descripcion: "Basada en alimentos naturales, aceite de oliva, vegetales y pescado." },
  ];

  useEffect(() => {
    if (auth.currentUser?.uid) {
      cargarUltimaMedicion(auth.currentUser.uid);
      cargarHistorial(auth.currentUser.uid);
    }
  }, [auth.currentUser]);

  useEffect(() => {
    if (dietaSeleccionada && ultimaMedicion?.caloriasObjetivo) {
      setSugerencias(calcularMacros(ultimaMedicion.caloriasObjetivo, dietaSeleccionada));
    }
  }, [dietaSeleccionada, ultimaMedicion]);

  const calcularMacros = (calorias, dieta) => ({
    proteinas: Math.round((calorias * dieta.p) / 4),
    carbohidratos: Math.round((calorias * dieta.c) / 4),
    grasas: Math.round((calorias * dieta.g) / 9),
    calorias,
  });

  const cargarUltimaMedicion = async (userId) => {
    try {
      const q = query(
        collection(db, "medicionesComposicion"),
        where("userId", "==", userId),
        orderBy("fecha", "desc")
      );
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const docData = snapshot.docs[0].data();
        setUltimaMedicion({
          peso: docData.peso,
          TDEE: docData.TDEE,
          caloriasObjetivo: docData.caloriasObjetivo,
          fecha: docData.fecha.toDate().toLocaleDateString(),
        });
      }
    } catch {
      Swal.fire({ icon: "error", title: "Error al cargar última medición" });
    }
  };

  const cargarHistorial = async (userId) => {
    try {
      const q = query(
        collection(db, "registroNutricional"),
        where("userId", "==", userId),
        orderBy("fecha", "desc")
      );
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        setHistorial(
          snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            fechaISO: doc.data().fecha.toDate().toISOString().split("T")[0],
            fecha: doc.data().fecha.toDate().toLocaleDateString(),
          }))
        );
      }
    } catch {
      Swal.fire({ icon: "error", title: "Error al cargar historial" });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let nuevoRegistro = { ...registro, [name]: value };

    if (["proteinas", "carbohidratos", "grasas"].includes(name)) {
      const p = parseFloat(nuevoRegistro.proteinas) || 0;
      const c = parseFloat(nuevoRegistro.carbohidratos) || 0;
      const g = parseFloat(nuevoRegistro.grasas) || 0;
      nuevoRegistro.calorias = Math.round(p * 4 + c * 4 + g * 9);
    }

    if (name === "calorias" && dietaSeleccionada) {
      nuevoRegistro = calcularMacros(Number(value) || 0, dietaSeleccionada);
    }

    setRegistro(nuevoRegistro);
  };

  const guardarRegistro = async () => {
    const { calorias, proteinas, carbohidratos, grasas, comida } = registro;

    if (!comida) {
      return Swal.fire({
        icon: "warning",
        title: "Selecciona el tipo de comida",
        text: "Ej: Desayuno, Almuerzo, Cena, Snack...",
      });
    }

    if (!calorias || !proteinas || !carbohidratos || !grasas) {
      return Swal.fire({ icon: "warning", title: "Completa todos los campos" });
    }

    try {
      await addDoc(collection(db, "registroNutricional"), {
        userId: auth.currentUser.uid,
        ...registro,
        fecha: Timestamp.fromDate(new Date(`${fechaSeleccionada}T00:00:00`)),
      });

      Swal.fire({
        icon: "success",
        title: `Registro guardado para el ${fechaSeleccionada}`,
      });

      setRegistro({ calorias: "", proteinas: "", carbohidratos: "", grasas: "", comida: "" });
      await cargarHistorial(auth.currentUser.uid);
    } catch {
      Swal.fire({ icon: "error", title: "Error al guardar registro" });
    }
  };

const eliminarRegistro = async (id) => {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("Usuario no autenticado");

    const refDoc = doc(db, "registroNutricional", id);

    await deleteDoc(refDoc);
    Swal.fire({ icon: "success", title: "Registro eliminado" });

    await cargarHistorial(user.uid);
  } catch (error) {
    console.error("Error al eliminar el registro:", error);
    Swal.fire({ icon: "error", title: "Error al eliminar registro" });
  }
};

  const registrosDelDia = historial.filter((r) => r.fechaISO === fechaSeleccionada);

  const consumoDiario = registrosDelDia.reduce(
    (acc, r) => ({
      calorias: acc.calorias + Number(r.calorias || 0),
      proteinas: acc.proteinas + Number(r.proteinas || 0),
      carbohidratos: acc.carbohidratos + Number(r.carbohidratos || 0),
      grasas: acc.grasas + Number(r.grasas || 0),
    }),
    { calorias: 0, proteinas: 0, carbohidratos: 0, grasas: 0 }
  );

  const obtenerEstadoCalorico = () => {
    if (!ultimaMedicion?.caloriasObjetivo) return null;
    const objetivo = Number(ultimaMedicion.caloriasObjetivo || 0);
    const actual = Number(consumoDiario.calorias || 0);
    const diferencia = ((actual - objetivo) / objetivo) * 100;

    if (Math.abs(diferencia) <= 5) return { color: "text-green-400", mensaje: "🟢 Dentro del objetivo calórico" };
    if (diferencia > 5) return { color: "text-red-400", mensaje: "🔴 Por encima del objetivo" };
    return { color: "text-yellow-400", mensaje: "🟡 Por debajo del objetivo" };
  };

  const estadoCalorico = obtenerEstadoCalorico();

  const porcentaje = ultimaMedicion?.caloriasObjetivo
    ? Math.min((consumoDiario.calorias / ultimaMedicion.caloriasObjetivo) * 100, 100)
    : 0;

  return (
    <div className="p-6 bg-[#0d0d12] rounded-xl text-white">
      <h2 className="text-2xl font-bold mb-4 text-green-400">🍽️ Objetivos Nutricionales</h2>

      <div className="mb-4 flex gap-2 items-center">
        <label className="text-sm text-gray-300">Ver fecha:</label>
        <input
          type="date"
          value={fechaSeleccionada}
          onChange={(e) => setFechaSeleccionada(e.target.value)}
          className="p-2 bg-[#1a1a22] border border-gray-700 rounded-lg"
        />
      </div>

      {ultimaMedicion && (
        <div className="p-4 mb-6 bg-[#1e1e2a] rounded-lg">
          <p>📆 <strong>Última medición:</strong> {ultimaMedicion.fecha}</p>
          <p>⚖️ <strong>Peso:</strong> {ultimaMedicion.peso} kg</p>
          <p>🔥 <strong>TDEE estimado:</strong> {ultimaMedicion.TDEE} kcal</p>
          <p>🎯 <strong>Calorías objetivo:</strong> {ultimaMedicion.caloriasObjetivo} kcal/día</p>

          <div className="w-full bg-gray-700 h-2 rounded-lg mt-4">
            <div
              className="h-full rounded-lg transition-all"
              style={{
                width: `${porcentaje}%`,
                backgroundColor:
                  porcentaje < 80 ? "#22c55e" : porcentaje < 100 ? "#facc15" : "#ef4444",
              }}
            ></div>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {Math.round(porcentaje)}% del objetivo diario
          </p>

          {estadoCalorico && (
            <p className={`mt-2 font-semibold ${estadoCalorico.color}`}>{estadoCalorico.mensaje}</p>
          )}
        </div>
      )}

      <div className="p-4 bg-[#1e1e2a] rounded-lg">
        <h3 className="text-lg font-bold mb-3">📥 Registrar ingesta por comida</h3>
        <select
          name="comida"
          value={registro.comida}
          onChange={handleChange}
          className="w-full p-2 mb-3 bg-[#1a1a22] border border-gray-700 rounded-lg"
        >
          <option value="">Selecciona tipo de comida...</option>
          <option value="Desayuno">Desayuno</option>
          <option value="Almuerzo">Almuerzo</option>
          <option value="Merienda">Merienda</option>
          <option value="Cena">Cena</option>
          <option value="Snack">Snack</option>
        </select>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🔥</span>
            <input type="number" name="calorias" placeholder="Calorías (kcal)" value={registro.calorias} onChange={handleChange} className="flex-1 p-2 bg-[#1a1a22] border border-gray-700 rounded-lg" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl">💪</span>
            <input type="number" name="proteinas" placeholder="Proteínas (g)" value={registro.proteinas} onChange={handleChange} className="flex-1 p-2 bg-[#1a1a22] border border-gray-700 rounded-lg" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🍞</span>
            <input type="number" name="carbohidratos" placeholder="Carbohidratos (g)" value={registro.carbohidratos} onChange={handleChange} className="flex-1 p-2 bg-[#1a1a22] border border-gray-700 rounded-lg" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🥑</span>
            <input type="number" name="grasas" placeholder="Grasas (g)" value={registro.grasas} onChange={handleChange} className="flex-1 p-2 bg-[#1a1a22] border border-gray-700 rounded-lg" />
          </div>
        </div>

        <button
          onClick={guardarRegistro}
          className="w-full mt-4 p-2 bg-green-600 hover:bg-green-700 rounded-lg transition"
        >
          Guardar ingesta
        </button>
      </div>

      {registrosDelDia.length > 0 && (
        <div className="mt-6">
          <h3 className="font-bold mb-2">🧾 Detalle por comida ({fechaSeleccionada})</h3>
          <div className="bg-[#1e1e2a] p-3 rounded-lg max-h-72 overflow-y-auto text-sm">
            {registrosDelDia.map((r) => (
              <div key={r.id} className="border-b border-gray-700 pb-2 mb-2 flex justify-between items-start">
                <div>
                  <p>🍽️ <strong>{r.comida}</strong> — {r.fecha}</p>
                  <p>🔥 {r.calorias} kcal | 💪 {r.proteinas} g | 🍞 {r.carbohidratos} g | 🥑 {r.grasas} g</p>
                </div>
                <button
                  onClick={() => eliminarRegistro(r.id)}
                  className="ml-4 text-red-400 hover:text-red-500 text-xs"
                >
                  ❌ Eliminar
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {historial.length > 0 && (
        <div className="mt-6">
          <h3 className="font-bold mb-2">📊 Historial reciente</h3>
          <div className="bg-[#1e1e2a] p-3 rounded-lg max-h-60 overflow-y-auto text-sm">
            {historial.map((r) => (
              <p key={r.id} className="border-b border-gray-700 pb-1 mb-1">
                📆 {r.fecha} — {r.comida} — 🔥 {r.calorias} kcal | 💪 {r.proteinas}g | 🍞 {r.carbohidratos}g | 🧈 {r.grasas}g
              </p>
            ))}
          </div>
        </div>
      )}

      {ultimaMedicion && (
        <div className="mt-6 p-4 bg-[#1e1e2a] rounded-lg">
          <h3 className="text-lg font-bold mb-3">📌 Sugerencias nutricionales</h3>
          <select
            onChange={(e) => {
              const selectedDiet = dietas[e.target.value];
              setDietaSeleccionada(selectedDiet);
              if (ultimaMedicion?.caloriasObjetivo && selectedDiet) {
                const nuevosMacros = calcularMacros(ultimaMedicion.caloriasObjetivo, selectedDiet);
                setRegistro((prev) => ({
                  ...prev,
                  calorias: prev.calorias || nuevosMacros.calorias,
                  proteinas: prev.proteinas || nuevosMacros.proteinas,
                  carbohidratos: prev.carbohidratos || nuevosMacros.carbohidratos,
                  grasas: prev.grasas || nuevosMacros.grasas,
                }));
                setSugerencias(nuevosMacros);
              }
            }}
            className="w-full p-2 bg-[#1a1a22] border border-gray-700 rounded-lg mb-2"
          >
            <option value="">Seleccionar dieta...</option>
            {dietas.map((d, index) => (
              <option key={d.nombre} value={index}>
                {d.nombre}
              </option>
            ))}
          </select>

          {dietaSeleccionada && (
            <p className="text-sm text-gray-300 italic mb-4">
              📖 {dietaSeleccionada.descripcion}
            </p>
          )}

          {sugerencias && (
            <div className="p-3 bg-[#262637] rounded-lg">
              <p>💪 <strong>Proteínas:</strong> {sugerencias.proteinas} g/día</p>
              <p>🍞 <strong>Carbohidratos:</strong> {sugerencias.carbohidratos} g/día</p>
              <p>🥑 <strong>Grasas:</strong> {sugerencias.grasas} g/día</p>
              <p className="text-xs text-gray-400 mt-2 italic">
                Calculado según la dieta seleccionada y tu objetivo calórico.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
