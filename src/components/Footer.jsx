import React from "react";
import { FaInstagram, FaFacebookF, FaTwitter, FaEnvelope } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="w-full bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300 py-4 mt-10 border-t border-gray-300 dark:border-gray-700">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between px-6 gap-4">
        {/*Derechos*/}
        <p className="text-sm text-center md:text-left">
          © {new Date().getFullYear()} <span className="font-semibold text-purple-500">Ki Farming</span> — Todos los derechos reservados
        </p>

        {/*Redes*/}
        <div className="flex space-x-4 text-lg">
          <a
            href="https://x.com/VSalvagiotto"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-purple-500 transition"
            aria-label="Twitter"
          >
            <FaTwitter />
          </a>

          <a
            href="https://www.facebook.com/valentinsalvagiotto//"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-purple-500 transition"
            aria-label="Facebook"
          >
            <FaFacebookF />
          </a>

          <a
            href="https://www.instagram.com/vale_salvagiotto/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-purple-500 transition"
            aria-label="Instagram"
          >
            <FaInstagram />
          </a>

          <a
            href="valentinsalvagiotto09@gmail.com"
            className="hover:text-purple-500 transition"
            aria-label="Correo"
          >
            <FaEnvelope />
          </a>
        </div>
      </div>
    </footer>
  );
}
