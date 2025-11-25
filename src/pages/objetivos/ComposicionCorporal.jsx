import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { db } from "../../firebaseConfig";
import { getAuth } from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  updateDoc,
  doc,
} from "firebase/firestore";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

export default function ComposicionCorporal() {
  const [form, setForm] = useState({
    peso: "",
    altura: "",
    edad: "",
    sexo: "",
    actividad: "",
  });

  const [resultado, setResultado] = useState(null);
  const [mediciones, setMediciones] = useState([]);
  const [objetivoConfig, setObjetivoConfig] = useState("");
  const [intensidad, setIntensidad] = useState("");
  const [objetivoId, setObjetivoId] = useState(null);
  const auth = getAuth();

  useEffect(() => {
    if (auth.currentUser?.uid) {
      cargarMediciones(auth.currentUser.uid);
      cargarObjetivo(auth.currentUser.uid);
    }
  }, [auth.currentUser]);

  const cargarMediciones = async (userId) => {
    try {
      const q = query(
        collection(db, "medicionesComposicion"),
        where("userId", "==", userId),
        orderBy("fecha", "desc")
      );
      const snapshot = await getDocs(q);
      const docs = snapshot.empty
        ? []
        : snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            fecha: doc.data().fecha?.toDate
              ? doc.data().fecha.toDate()
              : new Date(),
            peso: parseFloat(doc.data().peso),
            caloriasObjetivo: parseFloat(doc.data().caloriasObjetivo),
          }));

      setMediciones(docs);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error al cargar mediciones",
      });
    }
  };

  const cargarObjetivo = async (userId) => {
    try {
      const q = query(
        collection(db, "objetivoComposicion"),
        where("userId", "==", userId)
      );
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const obj = snapshot.docs[0];
        setObjetivoConfig(obj.data().objetivo);
        setIntensidad(obj.data().intensidad);
        setObjetivoId(obj.id);
      }
    } catch (err) {
      console.error("Error al cargar objetivo:", err);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const calcular = () => {
    const { peso, altura, edad, sexo, actividad } = form;

    if (!peso || !altura || !edad || !sexo || !actividad) {
      return Swal.fire({
        icon: "warning",
        title: "Completa todos los campos",
      });
    }
    if (!objetivoConfig || intensidad === "") {
      return Swal.fire({
        icon: "warning",
        title: "Configura tu objetivo antes de calcular",
      });
    }

    const p = parseFloat(peso);
    const a = parseFloat(altura);
    const e = parseFloat(edad);

    let TMB =
      sexo === "masculino"
        ? 66.47 + 13.75 * p + 5 * a - 6.75 * e
        : 655.09 + 9.56 * p + 1.85 * a - 4.67 * e;

    const factoresActividad = {
      sedentario: 1.2,
      ligero: 1.375,
      moderado: 1.55,
      activo: 1.725,
      muy_activo: 1.9,
    };

    const TDEE = TMB * factoresActividad[actividad];
    const intensidadFloat = parseFloat(intensidad);

    const caloriasObjetivo = Math.round(TDEE * (1 + intensidadFloat));
    let tipoCambio =
      intensidadFloat < 0 ? "déficit" : intensidadFloat > 0 ? "superávit" : "mantenimiento";

    setResultado({
      TMB: Math.round(TMB),
      TDEE: Math.round(TDEE),
      caloriasObjetivo,
      tipoCambio,
      recomendacion: `Tu ingesta recomendada es de **${caloriasObjetivo} kcal/día**, considerando un ${(
        intensidadFloat * 100
      ).toFixed(0)}% de ${tipoCambio}.`,
    });
  };

  const guardarMedicion = async () => {
    if (!resultado) {
      return Swal.fire({
        icon: "error",
        title: "Primero calcula tus valores",
      });
    }

    try {
      await addDoc(collection(db, "medicionesComposicion"), {
        ...form,
        peso: parseFloat(form.peso),
        objetivo: objetivoConfig,
        intensidad: parseFloat(intensidad),
        userId: auth.currentUser.uid,
        fecha: Timestamp.fromDate(new Date()),
        ...resultado,
      });

      Swal.fire({
        icon: "success",
        title: "Medición guardada correctamente",
      });

      setResultado(null);
      cargarMediciones(auth.currentUser.uid);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error al guardar",
      });
    }
  };

  const guardarObjetivo = async () => {
    if (!objetivoConfig || !intensidad) {
      return Swal.fire({
        icon: "warning",
        title: "Completa la configuración",
      });
    }

    try {
      if (objetivoId) {
        await updateDoc(doc(db, "objetivoComposicion", objetivoId), {
          objetivo: objetivoConfig,
          intensidad: parseFloat(intensidad),
        });
      } else {
        await addDoc(collection(db, "objetivoComposicion"), {
          userId: auth.currentUser.uid,
          objetivo: objetivoConfig,
          intensidad: parseFloat(intensidad),
        });
      }

      Swal.fire({
        icon: "success",
        title: "Objetivo actualizado",
      });
    } catch {
      Swal.fire({
        icon: "error",
        title: "Error al guardar objetivo",
      });
    }
  };

  /*Gráfico*/

    const medicionesOrdenadas = [...mediciones].sort((a, b) => a.fecha - b.fecha);

  return (
    <div className="p-6 bg-[#0d0d12] rounded-xl shadow-lg text-white">
      <h2 className="text-2xl font-bold mb-4 text-purple-400">📊 Composición Corporal</h2>

      {/*Objetivo*/}
      <div className="p-4 mb-6 bg-[#1e1e2a] rounded-lg">
        <h3 className="text-lg font-bold mb-3">🎯 Configurar objetivo</h3>

        <div className="grid grid-cols-2 gap-4">
          <select
            value={objetivoConfig}
            onChange={(e) => setObjetivoConfig(e.target.value)}
            className="p-2 bg-[#1a1a22] rounded-lg border border-gray-700"
          >
            <option value="">Seleccionar objetivo</option>
            <option value="definicion">Definición</option>
            <option value="mantenimiento">Mantenimiento</option>
            <option value="volumen">Volumen</option>
          </select>

          <select
            value={intensidad}
            onChange={(e) => setIntensidad(e.target.value)}
            className="p-2 bg-[#1a1a22] rounded-lg border border-gray-700"
          >
            <option value="">Intensidad</option>
            {objetivoConfig === "definicion" &&
              ["-0.05", "-0.10", "-0.15", "-0.20"].map((v) => (
                <option key={v} value={v}>{`${parseFloat(v) * 100}%`}</option>
              ))}
            {objetivoConfig === "volumen" &&
              ["0.05", "0.10", "0.15", "0.20"].map((v) => (
                <option key={v} value={v}>{`${parseFloat(v) * 100}%`}</option>
              ))}
            {objetivoConfig === "mantenimiento" && <option value="0">0%</option>}
          </select>
        </div>

        <button
          onClick={guardarObjetivo}
          className="w-full mt-4 p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
        >
          Guardar objetivo
        </button>
      </div>

      {/*Formulario*/}
      <div className="grid grid-cols-2 gap-4">
        {["peso", "altura", "edad"].map((campo) => (
          <input
            key={campo}
            type="number"
            name={campo}
            placeholder={
              campo === "peso"
                ? "Peso (kg)"
                : campo === "altura"
                ? "Altura (cm)"
                : "Edad"
            }
            value={form[campo]}
            onChange={handleChange}
            className="p-2 bg-[#1a1a22] border border-gray-700 rounded-lg"
          />
        ))}

        <select
          name="sexo"
          value={form.sexo}
          onChange={handleChange}
          className="p-2 bg-[#1a1a22] rounded-lg border border-gray-700"
        >
          <option value="">Sexo</option>
          <option value="masculino">Masculino</option>
          <option value="femenino">Femenino</option>
        </select>

        <select
          name="actividad"
          value={form.actividad}
          onChange={handleChange}
          className="p-2 bg-[#1a1a22] rounded-lg border border-gray-700"
        >
          <option value="">Actividad</option>
          <option value="sedentario">Sedentario</option>
          <option value="ligero">Ligero</option>
          <option value="moderado">Moderado</option>
          <option value="activo">Activo</option>
          <option value="muy_activo">Muy activo</option>
        </select>
      </div>

      <button
        onClick={calcular}
        className="w-full mt-6 p-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition"
      >
        Calcular
      </button>

      {/*Resultados*/}
      {resultado && (
        <div className="mt-6 p-4 bg-[#1e1e2a] rounded-lg">
          <p><strong>TMB:</strong> {resultado.TMB} kcal</p>
          <p><strong>TDEE:</strong> {resultado.TDEE} kcal</p>
          <p><strong>Objetivo:</strong> {resultado.caloriasObjetivo} kcal/día</p>
          <p className="italic text-sm mt-2">{resultado.recomendacion}</p>

          <button
            onClick={guardarMedicion}
            className="mt-4 w-full p-2 bg-green-600 hover:bg-green-700 rounded-lg"
          >
            Guardar medición
          </button>
        </div>
      )}

      {/*Historial*/}
      {mediciones.length > 0 && (
        <div className="mt-8">
          <h3 className="font-bold mb-2">📈 Evolución</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={medicionesOrdenadas}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={(m) => m.fecha.toLocaleDateString()} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="caloriasObjetivo" name="Calorías Objetivo" />
              <Line type="monotone" dataKey="peso" name="Peso (kg)" stroke="red" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
