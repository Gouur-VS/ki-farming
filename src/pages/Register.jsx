import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebaseConfig";
import { useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await createUserWithEmailAndPassword(auth, email, password);

      /*Alerta de exito*/
      await Swal.fire({
        icon: "success",
        title: "Cuenta creada",
        text: "¡Tu cuenta fue registrada correctamente! 🎉",
        timer: 1800,
        showConfirmButton: false,
      });

      navigate("/dashboard");
    } catch (error) {
      console.error("Error al registrarse:", error);

      /*Errores al ingresar*/
      if (error.code === "auth/email-already-in-use") {
        Swal.fire("⚠️ Correo en uso", "Ya existe una cuenta registrada con este correo.", "warning");
      } else if (error.code === "auth/invalid-email") {
        Swal.fire("❌ Correo inválido", "Verifica que el correo sea correcto.", "error");
      } else if (error.code === "auth/weak-password") {
        Swal.fire("⚠️ Contraseña débil", "Usa una contraseña más segura (mínimo 6 caracteres).", "warning");
      } else {
        Swal.fire("❌ Error", "No se pudo crear la cuenta.", "error");
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-all duration-500">
      <h2 className="text-3xl font-bold mb-6 text-violet-600 dark:text-violet-400">
        Crear Cuenta
      </h2>
      <form onSubmit={handleRegister} className="w-80 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-4">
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
          Registrarse
        </button>
      </form>
      <p className="mt-4 text-gray-600 dark:text-gray-400">
        ¿Ya tenés cuenta?{" "}
        <Link to="/login" className="text-violet-600 hover:underline">
          Iniciá sesión
        </Link>
      </p>
    </div>
  );
}
