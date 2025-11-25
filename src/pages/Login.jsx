import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebaseConfig";
import { useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);

      /*Alerta de éxito*/
      await Swal.fire({
        icon: "success",
        title: "Inicio de sesión exitoso",
        text: "¡Bienvenido nuevamente! 💪",
        timer: 1800,
        showConfirmButton: false,
      });

      navigate("/welcome");
    } catch (error) {
      console.error("Error al iniciar sesión:", error);

      /*Errores*/
      if (error.code === "auth/invalid-credential" || error.code === "auth/wrong-password") {
        Swal.fire("❌ Credenciales incorrectas", "Verifica tu correo y contraseña.", "error");
      } else if (error.code === "auth/user-not-found") {
        Swal.fire("⚠️ Usuario no encontrado", "No existe una cuenta con este correo.", "warning");
      } else {
        Swal.fire("❌ Error", "Ocurrió un problema al iniciar sesión.", "error");
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-all duration-500">
      <h2 className="text-3xl font-bold mb-6 text-violet-600 dark:text-violet-400">
        Iniciar Sesión
      </h2>
      <form onSubmit={handleLogin} className="w-80 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-4">
        <input
          type="email"
          placeholder="Correo electrónico"
          className="w-full px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 outline-none"
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Contraseña"
          className="w-full px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 outline-none"
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="submit"
          className="w-full bg-violet-500 hover:bg-violet-600 text-white py-2 rounded transition"
        >
          Entrar
        </button>
      </form>
      <p className="mt-4 text-gray-600 dark:text-gray-400">
        ¿No tenés cuenta?{" "}
        <Link to="/register" className="text-violet-600 hover:underline">
          Registrate
        </Link>
      </p>
    </div>
  );
}
