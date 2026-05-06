# BITÁCORA TÉCNICA — UNIVOZ
> **Proyecto:** UNIVOZ — Sistema de Comunicación en Lengua de Señas Mexicana (LSM)
> **Entorno:** Windows · Node.js · React + Vite
> **Estado:** En desarrollo

---

## ÍNDICE
1. [Visión General](#1-visión-general)
2. [Stack Tecnológico](#2-stack-tecnológico)
3. [Árbol de Carpetas](#3-árbol-de-carpetas)
4. [Configuraciones Clave](#4-configuraciones-clave)
5. [Sistema de Diseño](#5-sistema-de-diseño)
6. [Sistema de Rutas](#6-sistema-de-rutas)
7. [Páginas de Onboarding](#7-páginas-de-onboarding)
8. [Componentes Compartidos](#8-componentes-compartidos)
9. [Vistas Principales](#9-vistas-principales)
10. [Algoritmos y Utilidades](#10-algoritmos-y-utilidades)
11. [Assets Utilizados](#11-assets-utilizados)
12. [Almacenamiento Local](#12-almacenamiento-local)
13. [Cómo Correr el Proyecto](#13-cómo-correr-el-proyecto)
14. [Backend (Pendiente)](#14-backend-pendiente)

---

## 1. Visión General

**UNIVOZ** es una aplicación web móvil para comunicación accesible mediante Lengua de Señas Mexicana (LSM). Soporta cuatro perfiles de usuario: ciego/a, sordo/a, mudo/a y aprendiz de LSM.

### Flujo de la aplicación
```
/ (Splash)
├── /como-funciona  → Explicación de la app
└── /perfil         → Selección de perfil de usuario
    ├── Ciego/a     → /app/nlsm  (TextToSpeech: texto → voz)
    ├── Sordo/a     → /app       (App principal: señas LSM)
    ├── Mudo/a      → /app       (App principal: avatar 3D)
    └── Aprender    → /app       (App principal: aprender LSM)

/app/* (AppLayout con Header + TabNavigation fijos)
├── /app            → Learning   (Aprender señas)
├── /app/communicate → Communicate (Avatar 3D + teclado)
└── /app/translate  → Translate  (Cámara + IA → texto)
```

### Funcionalidades por módulo
| Módulo | Descripción |
|---|---|
| **Splash** | Pantalla de bienvenida animada con modo accesibilidad para ciegos |
| **Perfil** | Selección de tipo de usuario para personalizar la experiencia |
| **¿Cómo funciona?** | Explicación visual de los 3 módulos principales |
| **Aprender** | Vista base para lecciones LSM con modelo 3D |
| **Comunicarse** | Texto/voz → Avatar 3D ejecuta señas LSM en tiempo real |
| **Traducir** | Cámara → IA detecta señas → texto/voz |
| **TextToSpeech** | Para usuarios no-LSM: escribir/dictar → voz sintetizada |

---

## 2. Stack Tecnológico

### Lenguajes
| Lenguaje | Uso |
|---|---|
| **JavaScript (ESM)** | Toda la lógica frontend |
| **JSX** | Componentes React |
| **CSS** | Animaciones personalizadas (`index.css`) |
| **HTML** | Punto de entrada (`index.html`) |

### Dependencias de producción (`dependencies`)
| Paquete | Versión | Por qué se usa |
|---|---|---|
| `react` | ^19.2.4 | Framework UI declarativo |
| `react-dom` | ^19.2.4 | Renderizado React en el DOM |
| `react-router-dom` | ^7.14.0 | Enrutamiento SPA sin recarga |
| `framer-motion` | ^12.x | Animaciones de entrada en Splash, Profile, HowItWorks |
| `three` | ^0.183.2 | Motor 3D WebGL (base del avatar) |
| `@react-three/fiber` | ^9.5.0 | Renderer Three.js declarativo para React |
| `@react-three/drei` | ^10.7.7 | OrbitControls, Outlines, helpers para R3F |
| `@pixiv/three-vrm` | ^3.5.2 | Carga y anima el modelo VRM del avatar |
| `@mediapipe/tasks-vision` | ^0.10.34 | Detección de manos y postura corporal con IA (GPU) |

### Dependencias de desarrollo (`devDependencies`)
| Paquete | Versión | Propósito |
|---|---|---|
| `vite` | ^8.0.1 | Bundler/servidor de desarrollo con HMR |
| `@vitejs/plugin-react` | ^6.0.1 | Compilar JSX/React |
| `tailwindcss` | ^4.2.2 | Utilidades CSS |
| `@tailwindcss/postcss` | ^4.2.2 | Integración PostCSS de Tailwind v4 |
| `postcss` | ^8.5.9 | Procesador CSS (requerido por Tailwind) |
| `autoprefixer` | ^10.4.27 | Prefijos CSS automáticos |
| `@babel/core` | ^7.29.0 | Transpilador JS (base del React Compiler) |
| `babel-plugin-react-compiler` | ^1.0.0 | Optimización automática de renders |
| `@rolldown/plugin-babel` | ^0.2.1 | Integra Babel con Rolldown (bundler de Vite 8) |
| `eslint` | ^9.39.4 | Linter de código |
| `eslint-plugin-react-hooks` | ^7.0.1 | Reglas de Hooks para ESLint |
| `eslint-plugin-react-refresh` | ^0.5.2 | Soporte HMR sin perder estado |
| `globals` | ^17.4.0 | Variables globales para ESLint |
| `@types/react` | ^19.2.14 | Tipos para autocompletado en VSCode |
| `@types/react-dom` | ^19.2.3 | Tipos para autocompletado en VSCode |

---

## 3. Árbol de Carpetas

```
vite-project/
│
├── index.html               ← Punto de entrada HTML (monta React en #root)
├── vite.config.js           ← Configuración Vite + React Compiler
├── tailwind.config.js       ← Paleta de colores UNIVOZ
├── postcss.config.js        ← Pipeline PostCSS para Tailwind
├── eslint.config.js         ← Reglas de linting
├── package.json             ← Dependencias y scripts
├── package-lock.json        ← Árbol exacto de versiones
├── dump_vrm.js              ← Script utilitario: inspeccionar huesos del avatar VRM
├── BITACORA_TECNICA.md      ← Este documento
├── .gitignore
│
├── public/
│   └── avatar.vrm           ← Modelo 3D del avatar (formato VRM 1.0 / GLB)
│
└── src/
    ├── main.jsx             ← Monta <App /> en el DOM con BrowserRouter
    ├── App.jsx              ← Rutas globales: onboarding + /app/*
    ├── index.css            ← Animaciones CSS personalizadas (flash-red, pulse-sos)
    │
    ├── assets/              ← Íconos PNG usados en la UI
    │   ├── camera.png       ← Tab "Traducir" + botón ON/OFF cámara
    │   ├── communicate.png  ← Tab "Comunicarse"
    │   ├── learning.png     ← Tab "Aprender"
    │   ├── modelo3D.png     ← Preview estática del avatar en Learning
    │   ├── talk.png         ← Botón micrófono en Communicate
    │   ├── sound.png        ← Botón altavoz en Communicate y Translate
    │   ├── delete.png       ← Botón eliminar texto en Translate
    │   ├── play.png         ← Botón reproducir en Learning
    │   ├── pause.png        ← Botón pausar en Learning
    │   ├── repeat.png       ← Botón repetir en Learning
    │   ├── right.png        ← Botón "Siguiente" en Learning
    │   ├── left.png         ← Botón "Anterior" en Learning
    │   └── search.png       ← Ícono buscador en Header
    │   [Los siguientes NO están en uso activo aún:]
    │   ├── Favorite.png
    │   ├── add.png / addS.png
    │   ├── face.png / hand.png / chest.png
    │   ├── recording.png / random.png / greeting.png
    │
    ├── pages/               ← Pantallas de onboarding (flujo inicial)
    │   ├── Splash.jsx       ← Pantalla de bienvenida animada
    │   ├── Profile.jsx      ← Selección de perfil de usuario
    │   ├── HowItWorks.jsx   ← Explicación de los módulos
    │   └── AppLayout.jsx    ← Layout de la app principal (Header+Tabs+Routes)
    │
    ├── components/
    │   ├── Teclado.jsx      ← Teclado virtual LSM (letras + palabras)
    │   ├── layout/
    │   │   ├── Header.jsx       ← Barra superior: logo + buscador
    │   │   └── TabNavigation.jsx ← Tabs inferiores: Aprender/Comunicarse/Traducir
    │   ├── ui/
    │   │   └── Avatar.jsx       ← Avatar 3D VRM animable
    │   └── lsm/             ← (Reservado para futuros componentes LSM)
    │
    ├── views/               ← Pantallas principales de la app
    │   ├── Learning.jsx     ← /app — Aprender señas
    │   ├── Communicate.jsx  ← /app/communicate — Avatar + teclado
    │   ├── Translate.jsx    ← /app/translate — Cámara + IA
    │   └── TextToSpeech.jsx ← /app/nlsm — Para usuarios no-LSM
    │
    └── utils/
        └── signDetector.js  ← Motor de IA para detección de señas LSM
```

---

## 4. Configuraciones Clave

### `vite.config.js`
```js
import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }) // React Compiler: memoización automática
  ],
})
```

### `tailwind.config.js`
```js
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "univoz-primary": "#8B5CF6",  // Violeta — legado (usar #503980 directo)
        "univoz-light":   "#DDD6FE",  // Lavanda claro
        "univoz-bg":      "#F8FAFC",  // Casi blanco
        "univoz-dark":    "#4C1D95",  // Violeta oscuro
      },
    },
  },
};
```

### `index.css`
```css
@import "tailwindcss";
@config "../tailwind.config.js";

/* Animación de fondo rojo parpadeante (modo SOS activo) */
@keyframes flash-red {
  0%, 100% { background-color: rgba(255, 0, 0, 0); }
  50%       { background-color: rgba(255, 0, 0, 0.4); }
}

/* Animación de pulso expansivo rojo (botón SOS) */
@keyframes pulse-sos {
  0%  { transform: scale(1);   box-shadow: 0 0 0 0 rgba(255,0,0,0.7); }
  70% { transform: scale(1.1); box-shadow: 0 0 0 15px rgba(255,0,0,0); }
  100%{ transform: scale(1);   box-shadow: 0 0 0 0 rgba(255,0,0,0); }
}

.animate-flash-red { animation: flash-red 0.8s infinite; }
.animate-pulse-sos { animation: pulse-sos 1.0s infinite; }
```

---

## 5. Sistema de Diseño

Todos los componentes y vistas siguen este sistema de colores y estilos consistente:

### Paleta de colores
| Token | Valor | Uso |
|---|---|---|
| `#503980` | Violeta marca principal | Botones activos, textos de énfasis, headers |
| `#3a2960` | Violeta oscuro | Estado pressed/hover de botones |
| `#f5f3ff` | Lavanda muy claro | Fondos de cards, botones secundarios |
| `#fafafa` | Gris casi blanco | Fondo de página en vistas /app |
| `white` | Blanco | Cards principales, header, nav tabs |
| `#dc2626` | Rojo | Botón SOS, estado de escucha activo |
| Gradiente | `#3a2960 → #503980` | Fondo de Splash |

### Tipografía y bordes
- Fuente del sistema (sin fuente externa instalada).
- Botones de regreso: `w-10 h-10 rounded-full border border-gray-200 bg-white shadow-sm`
- Cards principales: `bg-white rounded-3xl shadow-md`
- Toggles (selector de modo): `rounded-full` con sliding pill animada

### Patrón de sub-header (botón de regreso)
Usado en todas las vistas dentro de `/app/*`:
```jsx
<div className="flex items-center gap-3 px-5 pt-6 pb-3">
  <button
    onClick={() => navigate("/perfil")}
    className="w-10 h-10 rounded-full border border-gray-200 bg-white
               flex items-center justify-center text-gray-600 shadow-sm"
  >
    ←
  </button>
  <div>
    <h2 className="text-lg font-extrabold text-gray-900">Título de la Vista</h2>
    <p className="text-xs text-gray-400">Subtítulo descriptivo</p>
  </div>
</div>
```

---

## 6. Sistema de Rutas

La app es una SPA. El enrutamiento lo maneja `react-router-dom` con `BrowserRouter`.

### Configuración en `main.jsx`
```jsx
<BrowserRouter>
  <App />
</BrowserRouter>
```

### Rutas globales en `App.jsx`
```jsx
<Routes>
  <Route path="/"              element={<Splash />} />
  <Route path="/perfil"        element={<Profile />} />
  <Route path="/como-funciona" element={<HowItWorks />} />
  <Route path="/app/nlsm"      element={<TextToSpeech />} />
  <Route path="/app/*"         element={<AppLayout />} />
</Routes>
```

### Sub-rutas dentro de `AppLayout.jsx`
```jsx
<Routes>
  <Route index             element={<Learning />}    />  {/* /app */}
  <Route path="communicate" element={<Communicate />} /> {/* /app/communicate */}
  <Route path="translate"   element={<Translate />}  /> {/* /app/translate */}
</Routes>
```

### Tabla completa de rutas
| URL | Componente | Descripción |
|---|---|---|
| `/` | `Splash` | Pantalla de bienvenida |
| `/perfil` | `Profile` | Selección de perfil |
| `/como-funciona` | `HowItWorks` | Cómo funciona la app |
| `/app` | `AppLayout > Learning` | Vista Aprender |
| `/app/communicate` | `AppLayout > Communicate` | Vista Comunicarse |
| `/app/translate` | `AppLayout > Translate` | Vista Traducir |
| `/app/nlsm` | `TextToSpeech` | Vista para no-LSM |

---

## 7. Páginas de Onboarding

### 7.1 `Splash.jsx` — `/`
**Propósito:** Primera pantalla. Logo animado + botones de acceso. Accesibilidad para ciegos.

**Estado:** Ninguno.
**Refs:** `timerRef` (setTimeout), `hasInteracted` (si el usuario tocó algo).

**Lógica de accesibilidad para ciegos:**
```js
// Si el usuario NO interactúa en 10 segundos:
setTimeout(() => {
  if (!hasInteracted.current) activateBlindMode();
}, 10000);

// activateBlindMode():
// 1. Sintetiza voz: "Bienvenido a Univoz. Di Comenzar o Cómo funciona"
// 2. Activa SpeechRecognition en español (es-MX)
// 3. Si dice "comenzar" → navigate("/perfil")
// 4. Si dice "funciona" → navigate("/como-funciona")
```

**Animaciones (framer-motion):**
- Logo: `initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }}` con `duration: 0.6`
- Botones: igual pero con `delay: 0.3` y `type: "spring", bounce: 0.45`

---

### 7.2 `Profile.jsx` — `/perfil`
**Propósito:** Selección de perfil para personalizar la experiencia.

**Estado:**
| Variable | Tipo | Descripción |
|---|---|---|
| `selected` | string \| null | ID del perfil seleccionado |
| `subSelected` | string \| null | `"nlsm"` o `"lsm"` |

**Constante `profiles`:**
```js
const profiles = [
  { id: "ciego",   icon: "🔊", title: "Soy ciego/a",     directRoute: null },
  { id: "sordo",   icon: "👁️", title: "Soy sordo/a",     directRoute: null },
  { id: "mudo",    icon: "💬", title: "Soy mudo/a",      directRoute: null },
  { id: "aprender",icon: "🤟", title: "Quiero aprender", directRoute: "/app" },
];
```

**Lógica de navegación:**
- `"aprender"` → navega directo a `/app` (sin submenú).
- Otros perfiles → muestra submenú: `"nlsm"` (No conozco LSM) o `"lsm"` (Sé LSM).
  - `nlsm` → `/app/nlsm` (TextToSpeech)
  - `lsm` → `/app`

---

### 7.3 `HowItWorks.jsx` — `/como-funciona`
**Propósito:** Explicación de los 4 pilares de la app con cards animadas.

**Constante `steps`:**
```js
const steps = [
  { icon: "🤟", title: "Aprende señas",     description: "Diccionario visual LSM con animaciones 3D." },
  { icon: "💬", title: "Comunícate",        description: "Escribe texto y el avatar lo traduce a señas." },
  { icon: "📷", title: "Traduce señas",     description: "Cámara interpreta señas → texto o voz." },
  { icon: "♿", title: "Accesible para todos", description: "Para ciegos, sordos, mudos o sordomudos." },
];
```

---

### 7.4 `AppLayout.jsx` — `/app/*`
**Propósito:** Layout de la app principal. Envuelve las vistas con Header fijo arriba y TabNavigation fijo abajo.

```jsx
<div className="min-h-screen overflow-y-auto bg-[#fafafa]">
  <Header />
  <Routes>
    <Route index              element={<Learning />}    />
    <Route path="communicate" element={<Communicate />} />
    <Route path="translate"   element={<Translate />}   />
  </Routes>
  <TabNavigation />
</div>
```

---

## 8. Componentes Compartidos

### 8.1 `Header.jsx`
**Ruta:** `src/components/layout/Header.jsx`
**Propósito:** Barra superior fija con logo y buscador. Visible en todas las vistas de `/app/*`.

```
[🤟 UNIVOZ]                    [🔍 Buscar seña...]
```

**Nota:** El buscador aún no está conectado a ninguna función.

---

### 8.2 `TabNavigation.jsx`
**Ruta:** `src/components/layout/TabNavigation.jsx`
**Propósito:** Barra de navegación inferior fija. 3 tabs.

| Tab | Ícono | Ruta | Activo cuando |
|---|---|---|---|
| Aprender | `learning.png` | `/app` (end) | Solo en `/app` exacto |
| Comunicarse | `communicate.png` | `/app/communicate` | En `/app/communicate` |
| Traducir señas | `camera.png` | `/app/translate` | En `/app/translate` |

**Color activo:** `text-[#503980]` · **Inactivo:** `text-gray-400`

---

### 8.3 `Teclado.jsx`
**Ruta:** `src/components/Teclado.jsx`
**Propósito:** Teclado virtual para que el usuario ingrese letras o palabras LSM.

**Props:**
| Prop | Tipo | Descripción |
|---|---|---|
| `texto` | string | Texto acumulado actual |
| `setTexto` | function | Setter del texto |
| `reproduciendo` | boolean | Si el avatar está animando |
| `setReproduciendo` | function | Para iniciar/detener animación |
| `modo` | string | `"deletreo"` o `"palabra"` |

**Constantes internas:**
```js
const abecedario = ["Q","W","E","R","T","Y","U","I","O","P",
                    "A","S","D","F","G","H","J","K","L","Ñ",
                    "Z","X","C","V","B","N","M"];
const palabrasLSM = ["HOLA","GRACIAS","POR FAVOR","ADIOS","LSM"];
```

**Funciones:**
- `manejarClickBoton(valor)`: modo `deletreo` acumula con `-` separador (`H-O-L-A`); modo `palabra` reemplaza.
- `manejarBorrar()`: elimina el último caracter (si hay `-`, retrocede 2 posiciones).

---

### 8.4 `Avatar.jsx`
**Ruta:** `src/components/ui/Avatar.jsx`
**Propósito:** Avatar 3D VRM que ejecuta señas LSM animadas.

**Props:**
| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `texto` | string | `""` | `"H-O-L-A"` o `"HOLA"` |
| `reproduciendo` | boolean | — | Si está animando |
| `setReproduciendo` | function | — | Para auto-detener al terminar |
| `velocidad` | number | `1` | Multiplicador 0.5x–2x |
| `trainedDict` | object | `{}` | Diccionario del localStorage |

**Constante `senas`:** Diccionario completo de poses VRM para A–Z + HOLA + GRACIAS.
- Cada clave es una letra/palabra.
- Cada valor es un mapa de huesos VRM con rotaciones `{x, y, z}`.
- Las letras `J`, `Z`, `Ñ` usan **funciones de tiempo** `(t) => valor` para animaciones de trazo.

**Constante `huesosControlados`:**
```js
// Lista única de todos los huesos usados en cualquier seña
const huesosControlados = Array.from(
  new Set(Object.values(senas).flatMap(sena => Object.keys(sena)))
);
```

**Nomenclatura de huesos VRM:**
```
J_Bip_R/L_UpperArm / LowerArm / Hand
J_Bip_R/L_Index/Middle/Ring/Little_1/2/3
J_Bip_R/L_Thumb_1/2/3
```

**Carga del modelo:**
```js
const loader = new GLTFLoader();
loader.register(parser => new VRMLoaderPlugin(parser));
loader.load("/avatar.vrm", gltf => setVrm(gltf.userData.vrm));
```

**Loop de animación `useFrame` — Prioridad de pose:**
```
1. Seña entrenada dinámica (interpolación de bins) → imitationPose
2. Seña hardcoded del diccionario `senas`
3. POSE_ESCUCHA (si está reproduciendo sin seña)
4. REPOSO
```

**Interpolación suave:**
```js
hueso.rotation.x = THREE.MathUtils.lerp(hueso.rotation.x, tx, 0.12);
// Factor 0.12 = transición en ~8 frames (~130ms a 60fps)
```

**Avance de letras:**
```js
setInterval(() => setIndiceLetra(prev => prev + 1), 1000 / velocidad);
// A velocidad 1x = 1 letra por segundo
```

**`VrmOutlines`:** Añade outline negro estilo cel-shading usando `drei/Outlines` + `createPortal`.

---
## 9. Vistas Principales

### 9.1 `Learning.jsx` — `/app`
**Propósito:** Pantalla base de lecciones LSM. Muestra una imagen estática del avatar con controles.

**Estado:**
| Variable | Tipo | Valor inicial | Descripción |
|---|---|---|---|
| `botonActivo` | string | `""` | Botón de control activo (reproducir/pausar) |
| `velocidad` | number | `1` | Velocidad (slider 0.5x–2x) |

**Sub-header:** Botón ← → navega a `/perfil`.
**Nota:** Los controles (Anterior/Siguiente/Reproducir) son visuales; aún sin lógica conectada.

---

### 9.2 `Communicate.jsx` — `/app/communicate`
**Propósito:** El usuario escribe o dicta texto → avatar 3D ejecuta las señas LSM.

**Estado:**
| Variable | Tipo | Descripción |
|---|---|---|
| `modo` | string | `"deletreo"` o `"palabra"` |
| `opcion` | string | `""`, `"hablar"` o `"escuchar"` |
| `velocidad` | number | Multiplicador del avatar (0.5–2) |
| `texto` | string | Texto formateado (`H-O-L-A`) |
| `reproduciendo` | boolean | Si el avatar está animando |
| `sosActive` | boolean | Si la alarma SOS está activa |
| `trainedDict` | object | Diccionario cargado desde localStorage |
| `isListening` | boolean | Si el micrófono está activo |
| `isSpeaking` | boolean | Si el TTS está hablando |

**Refs espejo:** `opcionRef`, `modoRef`, `isListeningRef` — evitan closures obsoletos en callbacks async.

**Función `speakTexto()`:** TTS con `window.speechSynthesis`. Convierte `H-O-L-A` → `"H O L A"`.

**Función `startListening()`:** STT con `window.SpeechRecognition`. Idioma `es-MX`.
- Modo `deletreo`: `"hola"` → `"H-O-L-A"`.
- Modo `palabra`: `"hola"` → `"HOLA"`.
- Si `opcion` sigue siendo `"hablar"` al terminar, se auto-reinicia.

**Sistema SOS:**
```js
useEffect(() => {
  // Cuando sosActive = true, reproduce en bucle con tasa 1.3:
  // "¡AYUDA! ¡NECESITO ASISTENCIA!"
  // Se repite cada 500ms
}, [sosActive]);
```

**Canvas 3D:**
```jsx
<Canvas camera={{ position: [0, 1, 2], fov: 45 }}>
  <ambientLight intensity={0.5} />
  <directionalLight position={[5, 2, 2]} intensity={2.5} />
  <pointLight position={[-3, 2, -2]} intensity={4} />
  <Avatar texto={texto} reproduciendo={reproduciendo}
          velocidad={velocidad} setReproduciendo={setReproduciendo}
          trainedDict={trainedDict} />
  <OrbitControls target={[0,0.1,0]} enablePan={false}
                 minDistance={0.5} maxDistance={0.8} makeDefault />
</Canvas>
```

---

### 9.3 `Translate.jsx` — `/app/translate`
**Propósito:** Cámara web + IA detectan señas LSM → texto/voz en tiempo real.

**Estado principal:**
| Variable | Descripción |
|---|---|
| `isCameraOn` | Si la cámara está encendida |
| `isRecording` | Si está en modo traducción activa |
| `autoRead` | Leer en voz alta cada seña detectada |
| `textMode` | `"letras"`, `"palabras"` o `"entrenar"` |
| `textoTraducido` | Texto acumulado de señas detectadas |
| `handedness` | `"Ambas"`, `"Diestro"` o `"Zurdo"` |
| `trainedDictionary` | Diccionario de señas entrenadas |
| `trainerInput` | Nombre de la seña en entrenamiento |
| `isTrainingSequence` | Si está grabando una seña dinámica |
| `signStatus` | Texto de debug: seña detectada actualmente |

**Refs del bucle de cámara:**
| Ref | Propósito |
|---|---|
| `videoRef` | Elemento `<video>` del DOM |
| `canvasRef` | Canvas para dibujar el esqueleto de detección |
| `landmarkerRef` | Instancia HandLandmarker (MediaPipe) |
| `poseLandmarkerRef` | Instancia PoseLandmarker (MediaPipe) |
| `requestRef` | ID del `requestAnimationFrame` activo |
| `smoothedLandmarksRef` | Landmarks de la mano con suavizado EMA |
| `rollingHistoryRef` | Buffer rodante de hasta 35 frames (señas dinámicas) |
| `frameCountRef` | Frames consecutivos con la misma seña (estabilizador) |
| `currentSignRef` | Seña detectada actualmente |
| `graceFramesRef` | Histéresis: tolera hasta 5 frames sin detección |
| `wordBuilderRef` | Acumula letras para formar palabras |
| `pauseTimerRef` | Timer: si mano desaparece 1.5s → leer palabra acumulada |

**Refs espejo (mirrors):** `isTrainingSeqRef`, `textModeRef`, `isRecordingRef`, `trainedDictRef`, `autoReadRef`, `handednessRef`, `trainTypeRef`.

**Inicialización MediaPipe:**
```js
const vision = await FilesetResolver.forVisionTasks(
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
);
// HandLandmarker: GPU, runningMode VIDEO, numHands: 2
// PoseLandmarker: GPU, runningMode VIDEO
```

**Función `toggleTrainingCapture()`:**
- Tap rápido (< 8 frames): guarda **seña estática** (21 landmarks normalizados).
- Mantener presionado (≥ 8 frames): guarda **seña dinámica** (3 bins × 21 landmarks).
- Persiste en `localStorage` bajo la clave `trained_signs_lsm`.

**Bucle `detectFrame()` (~60fps):**
```
1. Verificar cámara activa + modelos cargados
2. Obtener frame del video
3. Ejecutar HandLandmarker + PoseLandmarker
4. Dibujar esqueleto de postura (hombros, ancla amarilla)
5. Aplicar suavizado EMA (alpha=0.7) a landmarks de mano
6. Si entrenando: añadir frame al sequenceTrainerBuffer
7. Si grabando: añadir frame al rollingHistoryRef (max 35)
8. Dibujar esqueleto de mano (verde=traducción, cyan=entrenar, magenta=dinámica)
9. Pipeline de detección:
   a. detectDynamicFromTrained() — señas con movimiento
   b. detectFromTrained()        — KNN estático entrenado
   c. detectSignLSM()            — heurísticas hardcoded (fallback)
10. Estabilizador: N frames consecutivos antes de confirmar
11. Confirmar seña → añadir al texto → leer en voz alta
```

**Umbrales del estabilizador:**
```js
const triggerThreshold = isDynamic ? 3 : 12;
// Dinámica: 3 frames (~50ms)
// Estática: 12 frames (~200ms) — falsos positivos
```

---

### 9.4 `TextToSpeech.jsx` — `/app/nlsm`
**Propósito:** Para usuarios que no conocen LSM. Escribir o dictar texto → voz sintetizada.

**Estado:**
| Variable | Descripción |
|---|---|
| `text` | Texto escrito/dictado |
| `listening` | Si el micrófono está escuchando |

**Funciones:**
- `speak()`: `window.speechSynthesis` con `lang: "es-MX"`.
- `startListening()`: `SpeechRecognition` con `continuous: true`. Se auto-reinicia en `onend`.
- `stopListening()`: Detiene el reconocedor y actualiza estado.

**Layout:** Header con botón `← Volver` a `/perfil`, textarea de 6 líneas, botones TTS + micrófono, botón de Emergencia (rojo).

---

## 10. Algoritmos y Utilidades

### `src/utils/signDetector.js`
Archivo de lógica pura (sin dependencias React). Exporta funciones para detección de señas LSM.

### 10.1 `getDist(p1, p2)` — Distancia Euclidiana 3D
```js
Math.sqrt((p1.x-p2.x)² + (p1.y-p2.y)² + (p1.z-p2.z)²)
```
Usa las 3 dimensiones porque MediaPipe estima Z (profundidad).

### 10.2 `isFingerExtended(landmarks, tipIdx, pipIdx)`
```js
// Si la punta está > 110% más lejos de la muñeca que el nudillo medio → extendido
return getDist(tip, wrist) > getDist(pip, wrist) * 1.1;
```

### 10.3 `detectSignLSM(landmarks)` — Heurísticas del abecedario
Detecta letras LSM con reglas escritas a mano. Tabla de reglas:
| Letra | Condición |
|---|---|
| L | Índice + Pulgar extendidos, resto cerrado |
| I | Solo meñique extendido |
| U | Índice + Medio extendidos y juntos (dist < 0.05) |
| V | Índice + Medio extendidos y separados (dist ≥ 0.05) |
| W | Índice + Medio + Anular extendidos |
| B | Todos extendidos excepto pulgar |
| A | Puño cerrado + pulgar lateral |
| O | Pulgar toca al índice (dist < 0.04) |
| E/S | Todo cerrado: punta índice > 0.1 de muñeca → E, sino → S |

### 10.4 `normalizeLandmarks(landmarks, poseInfo)` — Normalización Espacial
```
1. ORIGEN: punto medio entre nariz y centro del pecho (landmarks de postura)
           Si no hay postura → usa la muñeca
2. TRASLACIÓN: restar origen a todos los puntos
3. ESCALA: dividir por la distancia máxima → rango [-1, 1]
```
**Por qué el pecho:** Permite distinguir señas por ubicación relativa al cuerpo (ej: HOLA frente vs GRACIAS pecho).

### 10.5 `detectFromTrained(...)` — KNN Estático (K=1)
```js
// Error promedio entre los 21 landmarks normalizados
avgError = sum(getDist(current[i], saved[i])) / 21;
if (minError > 0.25) return null; // rechazo
```

### 10.6 `compressToTemporalBins(framesBuffer, binCount)`
Convierte N frames en `binCount` frames promediados. Normaliza la duración de la seña (lento = rápido = misma firma).

### 10.7 `normalizeSequence(sequenceBins, initialPoseInfo)`
Como `normalizeLandmarks` pero para cada bin. Usa el origen del **primer frame** para preservar la trayectoria relativa.

### 10.8 `detectDynamicFromTrained(...)` — KNN Dinámico
Compara historia rodante normalizada vs patrones dinámicos guardados (3 o 5 bins).
```js
if (minError > 0.50) return null; // Umbral más permisivo que estático
```

### 10.9 Suavizado EMA en `Translate.jsx`
```js
smoothed[i].x = alpha * current[i].x + (1 - alpha) * prev[i].x;

## 11. Assets Utilizados

Todos en `src/assets/`:

| Archivo | Usado en |
|---|---|
| `camera.png` | `TabNavigation.jsx` (tab), `Translate.jsx` (botón ON/OFF) |
| `communicate.png` | `TabNavigation.jsx` |
| `learning.png` | `TabNavigation.jsx` |
| `search.png` | `Header.jsx` |
| `modelo3D.png` | `Learning.jsx` |
| `talk.png` | `Communicate.jsx` |
| `sound.png` | `Communicate.jsx` |
| `delete.png` | `Translate.jsx` |
| `play.png` | `Learning.jsx` |
| `pause.png` | `Learning.jsx` |
| `repeat.png` | `Learning.jsx` |
| `right.png` | `Learning.jsx` |
| `left.png` | `Learning.jsx` |

**Assets en `src/assets/` sin uso activo (reservados para futuras funciones):**
`Favorite.png`, `add.png`, `addS.png`, `face.png`, `hand.png`, `chest.png`, `recording.png`, `random.png`, `greeting.png`

**Modelo 3D en `/public/`:**
| Archivo | Formato | Descripción |
|---|---|---|
| `avatar.vrm` | VRM 1.0 (GLB+JSON) | Avatar con esqueleto J_Bip animable |

---

## 12. Almacenamiento Local

| Clave localStorage | Formato | Descripción |
|---|---|---|
| `trained_signs_lsm` | JSON string | Diccionario completo de señas entrenadas |

**Estructura del diccionario:**
```json
{
  "HOLA": {
    "type": "palabra",
    "variants": [
      [ /* 21 pts normalizados — seña estática */ ],
      [ /* 3 bins × 21 pts — seña dinámica */ ]
    ]
  }
}
```

---

## 13. Cómo Correr el Proyecto

```bash
# Instalar dependencias (primera vez)
cd vite-project
npm install

# Servidor de desarrollo con HMR
npm run dev
# → http://localhost:5173

# Build de producción
npm run build
# → genera /dist

# Preview del build
npm run preview

# Linting
npm run lint

# Inspeccionar huesos del avatar VRM
node dump_vrm.js
```

---

## 14. Backend (Pendiente)

**Estado actual:** Sin servidor ni base de datos.

### Pendientes conocidos
- [ ] Conectar el buscador del `Header` a datos reales.
- [ ] Autenticación y sesiones de usuario.
- [ ] Sincronizar `trained_signs_lsm` al servidor (actualmente solo `localStorage`).
- [ ] Lecciones dinámicas para la vista `Learning`.
- [ ] API REST o GraphQL para el backend.
- [ ] Base de datos SQL (referencia: `BitacoraProduccion/BD_Setup.sql`).
- [ ] Guardar preferencia de perfil de usuario seleccionado en `Profile.jsx`.

---
