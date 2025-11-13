import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import logo from "../assets/logo.png";

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div
      className="relative w-full min-h-screen flex flex-col items-center justify-center 
      text-gray-800 dark:text-gray-200 overflow-hidden
      bg-gray-50 dark:bg-gradient-to-br dark:from-[#0f0c29] dark:via-[#302b63] dark:to-[#24243e]
      transition-all duration-700"
    >
      {/*Fondo dinámico*/}
      <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-purple-700/20 via-pink-600/20 to-blue-700/20 animate-pulse-slow"></div>

      {/*Contenedor principal*/}
      <div className="relative z-10 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 w-full max-w-[90rem]">

        {/*Logo animado*/}
        <div className="relative flex items-center justify-center mb-6">
          <div className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-purple-500/30 blur-3xl animate-glow-pulse"></div>
          <motion.img
            src={logo}
            alt="Ki Farming Logo"
            className="w-32 sm:w-40 drop-shadow-lg z-10"
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.07, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        {/*Título*/}
        <motion.h1
          className="text-5xl sm:text-6xl font-extrabold text-center mb-3 
          text-purple-600 dark:text-purple-400 drop-shadow-lg"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
        Ki Farming
        </motion.h1>

        {/*Subtítulo*/}
        <motion.p
          className="text-center text-lg sm:text-xl max-w-2xl mb-10 text-gray-700 dark:text-gray-300"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Entrená, progresá y superate cada día.  
          Gestioná tus rutinas y seguí tu progreso fácilmente.
        </motion.p>

        {/*Tarjetas*/}
        <div className="flex flex-wrap justify-center gap-6 max-w-6xl">
          {/*Historial*/}
          <motion.div
            onClick={() => navigate("/dashboard")}
            className="cursor-pointer bg-white/90 dark:bg-gray-800/90 backdrop-blur-md 
            shadow-xl hover:shadow-purple-500/30 rounded-2xl p-6 w-72 text-center 
            transform hover:-translate-y-2 transition-all duration-300"
            whileHover={{ scale: 1.05 }}
          >
            <div className="text-5xl mb-3">📘</div>
            <h3 className="text-2xl font-semibold mb-2 text-purple-600 dark:text-purple-400">
              Historial
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Consultá tus entrenamientos pasados y analizá tu progreso.
            </p>
          </motion.div>

          {/*Nuevo Entrenamiento*/}
          <motion.div
            onClick={() => navigate("/nuevo-entrenamiento")}
            className="cursor-pointer bg-white/90 dark:bg-gray-800/90 backdrop-blur-md 
            shadow-xl hover:shadow-pink-500/30 rounded-2xl p-6 w-72 text-center 
            transform hover:-translate-y-2 transition-all duration-300"
            whileHover={{ scale: 1.05 }}
          >
            <div className="text-5xl mb-3">🏋️‍♂️</div>
            <h3 className="text-2xl font-semibold mb-2 text-pink-600 dark:text-pink-400">
              Nuevo Entrenamiento
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Registrá tus rutinas, pesos y repeticiones fácilmente.
            </p>
          </motion.div>

          {/*Progreso*/}
          <motion.div
            className="group relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-md 
            shadow-lg rounded-2xl p-6 w-72 text-center cursor-not-allowed opacity-70"
            whileHover={{ scale: 1.02 }}
          >
            <div className="text-5xl mb-3">📈</div>
            <h3 className="text-2xl font-semibold mb-2 text-blue-500 dark:text-blue-400">
              Progreso
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              🚧 Próximamente: gráficos para visualizar tus avances.
            </p>
            {/*Tooltip*/}
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 
              bg-blue-600 text-white text-sm px-3 py-1 rounded-lg opacity-0 
              group-hover:opacity-100 transition-all duration-300 shadow-lg">
              En desarrollo 🚧
            </div>
          </motion.div>

          {/*Objetivos*/}
          <motion.div
            className="group relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-md 
            shadow-lg rounded-2xl p-6 w-72 text-center cursor-not-allowed opacity-70"
            whileHover={{ scale: 1.02 }}
          >
            <div className="text-5xl mb-3">🎯</div>
            <h3 className="text-2xl font-semibold mb-2 text-green-500 dark:text-green-400">
              Objetivos
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              🚧 Próximamente: fijá metas y seguí tu rendimiento.
            </p>
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 
              bg-green-600 text-white text-sm px-3 py-1 rounded-lg opacity-0 
              group-hover:opacity-100 transition-all duration-300 shadow-lg">
              En desarrollo 🚧
            </div>
          </motion.div>

          {/*Ayuda*/}
          <motion.div
            className="group relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-md 
            shadow-lg rounded-2xl p-6 w-72 text-center cursor-not-allowed opacity-70"
            whileHover={{ scale: 1.02 }}
          >
            <div className="text-5xl mb-3">💡</div>
            <h3 className="text-2xl font-semibold mb-2 text-yellow-500 dark:text-yellow-400">
              Ayuda
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              🚧 Próximamente: guías y videos sobre ejercicios.
            </p>
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 
              bg-yellow-500 text-white text-sm px-3 py-1 rounded-lg opacity-0 
              group-hover:opacity-100 transition-all duration-300 shadow-lg">
              En desarrollo 🚧
            </div>
          </motion.div>
        </div>
      </div>

      {/*Animaciones*/}
      <style>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.05); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 10s ease-in-out infinite;
        }

        @keyframes glow-pulse {
          0%, 100% { transform: scale(1); opacity: 0.7; }
          50% { transform: scale(1.1); opacity: 0.9; }
        }
        .animate-glow-pulse {
          animation: glow-pulse 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
