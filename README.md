*Ki Farming — Aplicación web para registrar entrenamientos y progreso físico.

El proyecto Ki Farming consiste en el desarrollo de un software web que permita a los
usuarios realizar registros de rutinas de entrenamiento, desde los ejercicios realizados, hasta la
cantidad de repeticiones y las cargas de peso utilizadas para los mismos. De esta forma poder
llevar un seguimiento de su progreso físico con el correr del tiempo.

Además de ofrecer herramientas que permitan visualizar las estadísticas conseguidas
de los periódicos registros, establecer objetivos a futuro para poder marcar dicha profesión en
los registros y consultar los anteriores entrenamientos realizados. Con estas características, lo
que busca Ki Farming es facilitar la organización de los entrenamientos y el progreso físico
conseguido mediante un sistema de información intuitivo y accesible desde cualquier
dispositivo.

---

*Objetivo General

El objetivo general del proyecto es desarrollar una aplicación web multiplataforma que
permita el registro, consulta y análisis del progreso físico y lo entrenamientos personales,
ofreciendo una experiencia simplificada, eficiente y adaptada para todo tipo de necesidad que
posea el usuario.

*Objetivos Específicos

1. Permitir el registro de ejercicios, series, repeticiones y cargas utilizadas en cada
entrenamiento.
2. Facilitar el seguimiento del progreso físico mediante estadísticas e información
visual.
3. Ofrecer una interfaz clara, amigable y que se adapte a diferentes dispositivos.
4. Garantizar la seguridad en los datos cargados y su disponibilidad. 

---

*Despliegue

La aplicación se encuentra publicada online en Vercel:

https://ki-farming.vercel.app

---

*Tecnologías Utilizadas

Tecnología y su uso
React: Construcción del frontend y la interfaz de usuario.
React Router: Navegación interna y protección de rutas.
Firebase Authentication: Registro e inicio de sesión.
Firestore Database: Almacenamiento de entrenamientos.
TailwindCSS: Estilo moderno, limpio y responsivo para multiplataformas.
Framer Motion: Animaciones fluidas y atractivas.
SweetAlert2: Alertas y confirmaciones.
Vercel: Despliegue y hosting del proyecto.

---

*Instalación y ejecución de manera local

git clone https://github.com/Gouur-VS/ki-farming.git
cd ki-farming
npm install
npm run dev

---

*Autenticación 

Firebase Authentication
-Registro de email y contraseña.
-Login con email y contraseña.
-Protección de rutas (solo usuarios autenticados pueden acceder)

---

*Autor

Valentin Salvagiotto
Mail de contacto: valentinsalvagiotto09@gmail.com

--------- v1.0 ---------

---

*Nuevas funcionalidades

-Modulo de progreso con gráficos interactivos.

Este nuevo módulo permite que el usuario pueda selecionar los ejercicios
registrados y analizar el progreso de forma cuantitativa y gráfica en 
los períodos de fechas seleccionados.

-Modulo de objetivos para poder establecer sobrecarga progresiva.

La sección objetivos permite al usuario establecer objetivos sobre tres 
aspectos fundamentales del progreso físico como lo son la sobrecarga progresiva, el analisis de la composición coorporal y el seguimiento nutricional.
Dentro de esta seccion se encuentra la sobrecarga progresiva, la cual permite que el usuario pueda establecer objetivos para los ejercicios que realiza en sus sesiones de entrenamiento, analisis de la composición coorporal, que permite que el usuario pueda registrar sus medidas coorporales y establecer objetivos para realizar ciclos de volumen, definicion o mantenimiento, y el seguimiento nutricional, que de la mano con el analisis coorporal, permite que el usuario registre la cantidad de calorias y macronutrientes consume día a día, además de obtener guías en base a las dietas mas famosas que se aplican en el medio.

-Modulo de ayudas para almacenar guías y videos instructivos.

La seccion ayuda brinda al usuario las bases de los puntos mas importantes del ejercicio y que van de la mano con la sección de objetivos para que se pueda comprender como realizar los diversos apartados que dan vida al progreso físico, desde como realizar una sobrecarga progresiva, fuerza e hipertrofia, hasta nutrición y prevención de lesiones.
En esta sección, además, el usuario puede almacenar videos de youtube para que esten disponibles en la aplicación a modo de biblioteca personal.

--------- v2.0 ---------

---