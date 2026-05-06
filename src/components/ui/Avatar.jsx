import { useGLTF, Outlines } from "@react-three/drei";
import { useFrame, useThree, createPortal } from "@react-three/fiber";
import { useEffect, useState, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";

const senas = {
  REPOSO: {
    // Para que bajen, necesitamos rotar en Z hacia el cuerpo

    J_Bip_R_UpperArm: { x: 0, y: 0, z: 1 },

    J_Bip_R_LowerArm: { x: 0, y: 0, z: 0 },

    J_Bip_R_Hand: { x: 0, y: 0, z: 0 },

    J_Bip_L_UpperArm: { x: 0, y: 0, z: -1 }, // Negativo para el otro lado

    J_Bip_L_LowerArm: { x: 0, y: 0, z: 0 },

    J_Bip_L_Hand: { x: 0, y: 0, z: 0 },
  },

  POSE_ESCUCHA: {
    J_Bip_R_UpperArm: { x: -1, y: 0, z: 1.1 },

    J_Bip_R_LowerArm: { x: -1.7, y: 0, z: -3.8 },

    J_Bip_R_Hand: { x: 2, y: 0, z: 0 },
  },

  A: {
    J_Bip_R_Index1: { z: 1.4 },
    J_Bip_R_Index2: { z: 1.6 },
    J_Bip_R_Index3: { z: 0 },
    J_Bip_R_Middle1: { z: 1.4 },
    J_Bip_R_Middle2: { z: 1.6 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Ring2: { z: 1.6 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Little2: { z: 1.6 },
    J_Bip_R_Thumb1: { x: 0, y: 0.3, z: 0 },
    J_Bip_R_Thumb2: { z: 0 },
  },
  B: {
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 0 },
    J_Bip_R_Ring1: { z: 0 },
    J_Bip_R_Little1: { z: 0 },
    J_Bip_R_Thumb1: { x: 0.6, y: -0.2, z: 0.8 },
    J_Bip_R_Thumb2: { z: 0.5 },
  },
  C: {
    J_Bip_R_Hand: { x: 0.5 },
    J_Bip_R_Index1: { z: 0.6 },
    J_Bip_R_Index2: { z: 0.8 },
    J_Bip_R_Middle1: { z: 0.6 },
    J_Bip_R_Middle2: { z: 0.8 },
    J_Bip_R_Ring1: { z: 0.6 },
    J_Bip_R_Ring2: { z: 0.8 },
    J_Bip_R_Little1: { z: 0.6 },
    J_Bip_R_Little2: { z: 0.8 },
    J_Bip_R_Thumb1: { x: 0.2, y: 0.2, z: 0.6 },
    J_Bip_R_Thumb2: { z: 0.4 },
  },
  D: {
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Index2: { z: 0 },
    J_Bip_R_Middle1: { z: 1.4 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.5, y: 0.2, z: 1.0 },
  },
  E: {
    J_Bip_R_Index1: { z: 1.5 },
    J_Bip_R_Index2: { z: 1.5 },
    J_Bip_R_Middle1: { z: 1.5 },
    J_Bip_R_Middle2: { z: 1.5 },
    J_Bip_R_Ring1: { z: 1.5 },
    J_Bip_R_Ring2: { z: 1.5 },
    J_Bip_R_Little1: { z: 1.5 },
    J_Bip_R_Little2: { z: 1.5 },
    J_Bip_R_Thumb1: { x: 0.6, y: -0.3, z: 1.0 },
  },
  F: {
    J_Bip_R_Index1: { z: 1.2 },
    J_Bip_R_Index2: { z: 1.2 },
    J_Bip_R_Middle1: { z: 0 },
    J_Bip_R_Ring1: { z: 0 },
    J_Bip_R_Little1: { z: 0 },
    J_Bip_R_Thumb1: { x: 0.5, y: 0.2, z: 0.5 },
  },
  G: {
    J_Bip_R_Hand: { x: 0.0, y: 0.0, z: -1.0 },
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 1.4 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.2, y: 0.2, z: 0 },
  },
  H: {
    J_Bip_R_Hand: { x: 0.0, y: 0.0, z: -1.0 },
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 0 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.5, y: -0.2, z: 0.8 },
  },
  I: {
    J_Bip_R_Index1: { z: 1.4 },
    J_Bip_R_Middle1: { z: 1.4 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 0 },
    J_Bip_R_Thumb1: { x: 0.6, y: -0.2, z: 1.0 },
  },
  J: {
    J_Bip_R_UpperArm: { x: 0, y: 0, z: 1.2 },
    J_Bip_R_LowerArm: {
      z: (t) => -0.5 - Math.sin(t * Math.PI) * 0.4,
    },
    J_Bip_R_Hand: {
      x: 1.0,
      y: (t) => (t > 0.5 ? (t - 0.5) * 2 : 0),
      z: -0.5,
    },
    J_Bip_R_Index1: { z: 1.4 },
    J_Bip_R_Middle1: { z: 1.4 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 0 },
    J_Bip_R_Thumb1: { x: 0.6, y: -0.2, z: 1.0 },
  },
  K: {
    J_Bip_R_Hand: { z: 0.5 },
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 0.5 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.3, y: 0.3, z: 0.2 },
  },
  L: {
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 1.4 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0, y: 0.8, z: 0 },
  },
  M: {
    J_Bip_R_Hand: { z: 1.5, x: 0.5 },
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 0 },
    J_Bip_R_Ring1: { z: 0 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.8, y: -0.2, z: 1.0 },
  },
  N: {
    J_Bip_R_Hand: { z: 1.5, x: 0.5 },
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 0 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.8, y: -0.2, z: 1.0 },
  },
  Ñ: {
    J_Bip_R_Hand: { z: 1.5, x: 0.5, y: (t) => Math.sin(t * Math.PI * 2) * 0.5 },
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 0 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.8, y: -0.2, z: 1.0 },
  },
  O: {
    J_Bip_R_Index1: { z: 1.0 },
    J_Bip_R_Index2: { z: 0.5 },
    J_Bip_R_Middle1: { z: 1.0 },
    J_Bip_R_Middle2: { z: 0.5 },
    J_Bip_R_Ring1: { z: 1.0 },
    J_Bip_R_Ring2: { z: 0.5 },
    J_Bip_R_Little1: { z: 1.0 },
    J_Bip_R_Little2: { z: 0.5 },
    J_Bip_R_Thumb1: { x: 0.4, y: 0.4, z: 0.8 },
  },
  P: {
    J_Bip_R_Hand: { x: 1.0, z: -0.5 },
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 0.7 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.4, y: 0.4, z: 0.2 },
  },
  Q: {
    J_Bip_R_Hand: { z: 1.5 },
    J_Bip_R_Index1: { z: 0.5 },
    J_Bip_R_Index2: { z: 0.5 },
    J_Bip_R_Middle1: { z: 1.4 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.2, y: 0.2, z: 0.5 },
  },
  R: {
    J_Bip_R_Index1: { x: 0.15, z: 0 },
    J_Bip_R_Middle1: { x: -0.2, z: 0, y: 0.3 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.6, y: -0.2, z: 1.0 },
  },
  S: {
    J_Bip_R_Index1: { z: 1.4 },
    J_Bip_R_Index2: { z: 1.2 },
    J_Bip_R_Middle1: { z: 1.4 },
    J_Bip_R_Middle2: { z: 1.2 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Ring2: { z: 1.2 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Little2: { z: 1.2 },
    J_Bip_R_Thumb1: { x: 0.6, y: -0.5, z: 1.2 },
  },
  T: {
    J_Bip_R_Index1: { z: 1.2 },
    J_Bip_R_Index2: { z: 1.2 },
    J_Bip_R_Middle1: { z: 1.4 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.6, y: 0.1, z: 0.8 },
  },
  U: {
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 0 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.6, y: -0.2, z: 1.0 },
  },
  V: {
    J_Bip_R_Index1: { x: 0.2, z: 0 },
    J_Bip_R_Middle1: { x: -0.2, z: 0 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.6, y: -0.2, z: 1.0 },
  },
  W: {
    J_Bip_R_Index1: { x: 0.2, z: 0 },
    J_Bip_R_Middle1: { z: 0 },
    J_Bip_R_Ring1: { x: -0.2, z: 0 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.8, y: -0.2, z: 1.0 },
  },
  X: {
    J_Bip_R_Index1: { z: 0.5 },
    J_Bip_R_Index2: { z: 1.5 },
    J_Bip_R_Middle1: { z: 1.4 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.6, y: -0.2, z: 1.0 },
  },
  Y: {
    J_Bip_R_Index1: { z: 1.4 },
    J_Bip_R_Middle1: { z: 1.4 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 0 },
    J_Bip_R_Thumb1: { x: 0, y: 0.8, z: 0 },
  },
  Z: {
    J_Bip_R_UpperArm: { x: 0, y: 0, z: 1.2 },
    J_Bip_R_LowerArm: {
      x: (t) => (t < 0.33 ? t : t < 0.66 ? 0.33 - (t - 0.33) : 0),
      y: (t) => Math.sin(t * Math.PI) * 0.5,
      z: (t) => -1.5 + Math.cos(t * Math.PI) * 0.5,
    },
    J_Bip_R_Hand: { x: 1, y: 1 },
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 1.4 },
    J_Bip_R_Ring1: { z: 1.4 },
    J_Bip_R_Little1: { z: 1.4 },
    J_Bip_R_Thumb1: { x: 0.6, y: -0.2, z: 1.0 },
  },

  // --- PALABRAS ---
  HOLA: {
    J_Bip_R_UpperArm: { x: -0.5, y: 0.2, z: 1.2 },
    J_Bip_R_LowerArm: { x: -0.8, y: 0, z: -0.5 },
    J_Bip_R_Hand: { x: 0, y: 0, z: 0 },
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 0 },
    J_Bip_R_Ring1: { z: 0 },
    J_Bip_R_Little1: { z: 0 },
  },
  GRACIAS: {
    J_Bip_R_UpperArm: { x: -1.2, y: 0.2, z: 0.8 },
    J_Bip_R_LowerArm: { x: -1.5, y: 0, z: -1.2 },
    J_Bip_R_Hand: { x: 0.5, y: 0, z: 0 },
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Middle1: { z: 0 },
    J_Bip_R_Ring1: { z: 0 },
  },
};

const huesosControlados = Array.from(
  new Set(Object.values(senas).flatMap((sena) => Object.keys(sena))),
);

function VrmOutlines({ scene }) {
  const meshes = useMemo(() => {
    const found = [];
    scene.traverse((child) => {
      if (child.isMesh) {
        found.push(child);
      }
    });
    return found;
  }, [scene]);

  return meshes.map((mesh, idx) =>
    createPortal(<Outlines thickness={0.05} color="black" />, mesh),
  );
}

export default function Avatar({
  texto = "",
  reproduciendo,
  setReproduciendo,
  velocidad = 1,
  trainedDict = {},
}) {
  const { camera } = useThree();
  const [vrm, setVrm] = useState(null);
  const [indiceLetra, setIndiceLetra] = useState(0);
  const tiempoInicioRef = useRef(0);

  // Cargador de VRM
  useEffect(() => {
    const loader = new GLTFLoader();
    // Registramos el plugin de VRM para que interprete materiales y outlines
    loader.register((parser) => new VRMLoaderPlugin(parser));

    loader.load(
      "/avatar.vrm",
      (gltf) => {
        const vrmModel = gltf.userData.vrm;
        // Loggear todos los meshes/nodos de la escena para verificar sus nombres (solo 1 vez)
        gltf.scene.traverse((child) => {
          child.frustumCulled = false;
        });
        console.log("VRM model loaded. Nodes missing:");
        huesosControlados.forEach((nombre) => {
          if (!gltf.scene.getObjectByName(nombre)) {
            console.warn("No se encontró el hueso:", nombre);
          }
        });

        setVrm(vrmModel);
      },
      undefined,
      (error) => console.error("Error cargando VRM:", error),
    );
  }, []);

  useFrame((state, delta) => {
    if (!vrm) return;

    const suavizado = 0.12;
    const letras = texto ? texto.split("-") : [];
    const letraActual = letras[indiceLetra] || "";
    const senaInfo = senas[letraActual] || {};

    // Calculamos el tiempo que lleva reproduciéndose esta letra
    // Para que los movimientos de J y Z sepan en qué fase del trazo están
    const t = performance.now() / 1000 - tiempoInicioRef.current;

    // -- LÓGICA DE IMITACIÓN (DICCIONARIO ENTRENADO) --
    let imitationPose = null;
    const trainedData = trainedDict[letraActual];
    if (trainedData) {
      const variants = trainedData.variants || trainedData;
      const pattern = variants[0]; // Usamos la primera variante por ahora

      if (pattern && (pattern.length === 3 || pattern.length === 5)) {
        const binCount = pattern.length;
        const progress = (t * velocidad) % 1; // 0 a 1
        const indexF = progress * (binCount - 1);
        const idx1 = Math.floor(indexF);
        const idx2 = Math.min(idx1 + 1, binCount - 1);
        const alpha = indexF - idx1;

        // Interpolar entre bins para suavidad total
        const bin1 = pattern[idx1];
        const bin2 = pattern[idx2];
        const currentPoints = bin1.map((p, i) => ({
          x: p.x + (bin2[i].x - p.x) * alpha,
          y: p.y + (bin2[i].y - p.y) * alpha,
          z: p.z + (bin2[i].z - p.z) * alpha,
        }));

        // Mapeo Heurístico de Landmarks -> Huesos VRM
        // MediaPipe Landmarks: 0=wrist, 5=index_base, 8=index_tip...
        imitationPose = {};

        // 1. BRAZO (Basado en la Muñeca: Punto 0)
        // Escalado: Landmarks están en rango aprox [-1, 1] relativo al pecho
        const wrist = currentPoints[0];
        imitationPose.J_Bip_R_UpperArm = {
          x: -1.2 + wrist.y * -1.5, // Altura
          y: wrist.x * 0.5, // Lateral
          z: 0.8 + wrist.x * -1.0, // Rotación hombro
        };
        imitationPose.J_Bip_R_LowerArm = {
          x: -1.0 + wrist.z * 2.0,
          y: 0,
          z: -1.5 + wrist.y * -2.0,
        };
        imitationPose.J_Bip_R_Hand = {
          x: 0.5,
          y: 0.5,
          z: 0,
        };

        // 2. DEDOS (Basado en la distancias punta-base)
        const mapFinger = (baseIdx, tipIdx, bonePrefix) => {
          const base = currentPoints[baseIdx];
          const tip = currentPoints[tipIdx];
          const dx = tip.x - base.x,
            dy = tip.y - base.y,
            dz = tip.z - base.z;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          // Si la punta está cerca de la base, el dedo está cerrado (rotación alta en Z)
          const curl = Math.max(0, 1.4 - dist * 10);
          imitationPose[`${bonePrefix}1`] = { z: curl };
          imitationPose[`${bonePrefix}2`] = { z: curl * 0.8 };
        };

        mapFinger(5, 8, "J_Bip_R_Index");
        mapFinger(9, 12, "J_Bip_R_Middle");
        mapFinger(13, 16, "J_Bip_R_Ring");
        mapFinger(17, 20, "J_Bip_R_Little");

        // Pulgar especial
        const thumbDist = Math.sqrt(
          Math.pow(currentPoints[4].x - currentPoints[17].x, 2) +
            Math.pow(currentPoints[4].y - currentPoints[17].y, 2),
        );
        imitationPose.J_Bip_R_Thumb1 = {
          x: 0.5,
          y: thumbDist > 0.1 ? 0.8 : -0.2,
          z: 0.5,
        };
      }
    }

    // Helper para evaluar números o funciones basados en el tiempo t
    const getVal = (val) => (typeof val === "function" ? val(t) : val);

    // Accedemos a los huesos originales a través de la escena por nombre
    huesosControlados.forEach((nombre) => {
      // Usamos el hueso directamente desde la escena GLTF para respetar los ejes originales con los que afinó las rotaciones
      const hueso = vrm.scene.getObjectByName(nombre);

      if (hueso) {
        let tx = 0,
          ty = 0,
          tz = 0;

        if (reproduciendo) {
          // PRIORIDAD: 1. Imitación entrenada -> 2. Seña hardcoded -> 3. Pose Escucha -> 4. Reposo
          const poseSource =
            imitationPose && imitationPose[nombre] ? imitationPose : senaInfo;

          tx =
            getVal(poseSource[nombre]?.x) ??
            getVal(senas.POSE_ESCUCHA[nombre]?.x) ??
            getVal(senas.REPOSO[nombre]?.x) ??
            0;
          ty =
            getVal(poseSource[nombre]?.y) ??
            getVal(senas.POSE_ESCUCHA[nombre]?.y) ??
            getVal(senas.REPOSO[nombre]?.y) ??
            0;
          tz =
            getVal(poseSource[nombre]?.z) ??
            getVal(senas.POSE_ESCUCHA[nombre]?.z) ??
            getVal(senas.REPOSO[nombre]?.z) ??
            0;
        } else {
          tx = senas.REPOSO[nombre]?.x ?? 0;
          ty = senas.REPOSO[nombre]?.y ?? 0;
          tz = senas.REPOSO[nombre]?.z ?? 0;
        }

        hueso.rotation.x = THREE.MathUtils.lerp(
          hueso.rotation.x,
          tx,
          suavizado,
        );
        hueso.rotation.y = THREE.MathUtils.lerp(
          hueso.rotation.y,
          ty,
          suavizado,
        );
        hueso.rotation.z = THREE.MathUtils.lerp(
          hueso.rotation.z,
          tz,
          suavizado,
        );
      }
    });

    // Actualizamos Físicas, SpringBones y LookAt de manera manual para evitar que vrm.humanoid.update() sobrescriba los huesos originales
    if (vrm.springBoneManager) vrm.springBoneManager.update(delta);
    if (vrm.expressionManager) vrm.expressionManager.update();
    if (vrm.lookAt) vrm.lookAt.update(delta);
  });

  useEffect(() => {
    let intervalo;
    if (reproduciendo && texto) {
      const letras = texto.split("-");
      tiempoInicioRef.current = performance.now() / 1000;
      intervalo = setInterval(() => {
        setIndiceLetra((prev) => {
          tiempoInicioRef.current = performance.now() / 1000; // Reiniciar tiempo para la nueva letra
          return prev < letras.length - 1 ? prev + 1 : prev;
        });
      }, 1000 / velocidad);
    } else {
      setIndiceLetra(0);
      tiempoInicioRef.current = performance.now() / 1000;
    }
    return () => clearInterval(intervalo);
  }, [reproduciendo, texto, velocidad]);

  useEffect(() => {
    if (!reproduciendo || !texto) return;
    const letras = texto.split("-");
    if (indiceLetra === letras.length - 1) {
      const timeout = setTimeout(
        () => setReproduciendo(false),
        1000 / velocidad,
      );
      return () => clearTimeout(timeout);
    }
  }, [indiceLetra, reproduciendo, texto, velocidad, setReproduciendo]);

  if (!vrm) return null;

  return (
    <primitive object={vrm.scene} position={[0, -1.0, 0]} scale={1.2}>
      <VrmOutlines scene={vrm.scene} />
    </primitive>
  );
}
