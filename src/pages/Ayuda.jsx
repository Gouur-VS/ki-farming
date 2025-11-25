import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaChevronDown, FaChevronUp, FaPlus, FaTrash } from "react-icons/fa";
import { db } from "../firebaseConfig";
import { getAuth } from "firebase/auth";
import { collection, addDoc, getDocs, deleteDoc, doc, query, where } from "firebase/firestore";

const helpSections = [
  {
    id: "entrenamiento",
    title: "🏋️‍♂️ Guías de Entrenamiento",
    description:
      "Conceptos básicos sobre fuerza, progresión, volumen y técnicas correctas.",
    videos: [
      { title: "Cómo progresar en fuerza", url: "https://www.youtube.com/watch?v=9Ba9zGMpdU8" },
      { title: "Fuerza e Hipertrofia", url: "https://www.youtube.com/watch?v=WuzTGQp-AOo" },
    ],
  },
  {
    id: "nutricion",
    title: "🍽️ Nutrición y Rendimiento",
    description:
      "Cómo comer para maximizar masa muscular, reducir grasa y sostener energía.",
    videos: [
      { title: "Nutrición para recomposición corporal", url: "https://www.youtube.com/watch?v=eQMVJNktj_Q" },
      { title: "¿Qué comer antes y después del entrenamiento?", url: "https://www.youtube.com/watch?v=ilD9YQy96d4" },
    ],
  },
  {
    id: "movilidad",
    title: "🧘 Movilidad y Prevención",
    description: "Evitar lesiones y mejorar rango de movimiento para entrenar seguro.",
    videos: [
      { title: "Rutina de movilidad para principiantes", url: "https://www.youtube.com/watch?v=Pnbwyxh4LJs" },
    ],
  },
];

export default function Ayuda() {
  const [activeIndex, setActiveIndex] = useState(null);
  const [showForm, setShowForm] = useState(null);
  const [customResources, setCustomResources] = useState({});
  const [newResource, setNewResource] = useState({ title: "", url: "" });

  const auth = getAuth();
  const user = auth.currentUser;

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  /*Cargar recursos personalizados desde Firebase*/
  useEffect(() => {
    const fetchResources = async () => {
      if (!user) return;

      let data = {};
      for (const section of helpSections) {
        const q = query(
          collection(db, "ayuda_recursos"),
          where("userId", "==", user?.uid),
          where("section", "==", section.id)
        );
        const querySnapshot = await getDocs(q);
        data[section.id] = querySnapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
      }
      setCustomResources(data);
    };

    fetchResources();
  }, [user]);

  /*Guardar recurso*/
  const handleAddResource = async (sectionId) => {
    if (!user || !newResource.url || !newResource.title) return;

    const docRef = await addDoc(collection(db, "ayuda_recursos"), {
      ...newResource,
      section: sectionId,
      userId: user.uid,
    });

    setCustomResources((prev) => ({
      ...prev,
      [sectionId]: [...(prev[sectionId] || []), { id: docRef.id, ...newResource }],
    }));

    setNewResource({ title: "", url: "" });
    setShowForm(null);
  };

  /*Eliminar recurso*/
  const handleDeleteResource = async (sectionId, resourceId) => {
    await deleteDoc(doc(db, "ayuda_recursos", resourceId));

    setCustomResources((prev) => ({
      ...prev,
      [sectionId]: prev[sectionId].filter((res) => res.id !== resourceId),
    }));
  };

  return (
    <div className="min-h-screen p-6 bg-[#0b1522] text-gray-200 flex flex-col items-center">
      <div className="max-w-4xl w-full bg-[#101d2e] rounded-2xl shadow-xl p-6 border border-gray-700">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-center text-purple-400 mb-4"
        >
          📌 Ayuda – Guías y Videos
        </motion.h1>
        <p className="text-center text-gray-400 mb-6">
          Aprendé cómo entrenar mejor, alimentarte adecuadamente y evitar lesiones.
        </p>

        {helpSections.map((section, index) => (
          <motion.div
            key={index}
            className="mb-4 rounded-xl overflow-hidden border border-gray-700 bg-[#0e1a29]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <button
              className="w-full flex justify-between items-center p-4 hover:bg-[#142338] transition"
              onClick={() => toggleAccordion(index)}
            >
              <span className="font-semibold">{section.title}</span>
              {activeIndex === index ? <FaChevronUp /> : <FaChevronDown />}
            </button>

            {activeIndex === index && (
              <div className="p-4 border-t border-gray-700 space-y-4">
                <p className="text-gray-300">{section.description}</p>

                <div>
                  <h3 className="font-bold text-purple-400 mb-2">🎥 Videos y recursos</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {[...section.videos, ...(customResources[section.id] || [])].map((video, i) => (
                      <div key={i} className="bg-black rounded-lg overflow-hidden shadow-lg relative">

                        {/*Iframe*/}
                        <iframe
                          width="100%"
                          height="210"
                          src={video.url.replace("watch?v=", "embed/")}
                          title={video.title}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        ></iframe>

                        <p className="text-center p-2 text-sm">{video.title}</p>

                        {"id" in video && (
                          <button
                            onClick={() => handleDeleteResource(section.id, video.id)}
                            className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-xs p-2 rounded-lg transition"
                          >
                            <FaTrash />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/*Botón + agregar*/}
                <button
                  onClick={() => setShowForm(showForm === section.id ? null : section.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-xl text-sm transition"
                >
                  <FaPlus /> Agregar recurso
                </button>

                {showForm === section.id && (
                  <div className="bg-[#101d2e] p-4 rounded-xl border border-gray-700 mt-2">
                    <input
                      type="text"
                      placeholder="Título del recurso"
                      value={newResource.title}
                      onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                      className="w-full p-2 mb-2 rounded bg-[#0b1522] border border-gray-700 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="URL de YouTube o blog"
                      value={newResource.url}
                      onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                      className="w-full p-2 mb-2 rounded bg-[#0b1522] border border-gray-700 text-sm"
                    />
                    <button
                      onClick={() => handleAddResource(section.id)}
                      className="w-full bg-green-600 hover:bg-green-700 p-2 rounded-lg text-sm"
                    >
                      Guardar recurso
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
