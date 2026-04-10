import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useState } from "react";
import * as THREE from "three";

const senas = {
  POSE_ESCUCHA: {
    J_Bip_R_UpperArm: { x: -1, y: 0, z: 1.1 },
    J_Bip_R_LowerArm: { x: -1.7, y: 0, z: -3.8 },
    J_Bip_R_Hand: { x: 2, y: 0, z: 0 },
  },
  A: {
    J_Bip_R_Index1: { z: 1.5 },
    J_Bip_R_Index2: { z: 1.5 },
    J_Bip_R_Index3: { z: 1.2 },
    J_Bip_R_Middle1: { z: 1.5 },
    J_Bip_R_Middle2: { z: 1.5 },
    J_Bip_R_Middle3: { z: 1.2 },
    J_Bip_R_Ring1: { z: 1.5 },
    J_Bip_R_Ring2: { z: 1.5 },
    J_Bip_R_Ring3: { z: 1.2 },
    J_Bip_R_Little1: { z: 1.5 },
    J_Bip_R_Little2: { z: 1.5 },
    J_Bip_R_Little3: { z: 1.2 },
    J_Bip_R_Thumb1: { x: 0.5, y: 0.3, z: 0.7 },
    J_Bip_R_Thumb2: { x: 0.1, z: 0.5 },
  },
  B: {
    J_Bip_R_Index1: { z: 0 },
    J_Bip_R_Index2: { z: 0 },
    J_Bip_R_Index3: { z: 0 },
    J_Bip_R_Middle1: { z: 0 },
    J_Bip_R_Middle2: { z: 0 },
    J_Bip_R_Middle3: { z: 0 },
    J_Bip_R_Thumb1: { x: 0.8, z: 0.6 },
  },
};

export default function Avatar({
  texto = "",
  reproduciendo,
  setReproduciendo,
  velocidad = 1,
}) {
  const { scene, nodes, materials } = useGLTF("/avatar.vrm");
  const [indiceLetra, setIndiceLetra] = useState(0);

  const huesosControlados = [
    "J_Bip_R_UpperArm",
    "J_Bip_R_LowerArm",
    "J_Bip_R_Hand",
    "J_Bip_R_Index1",
    "J_Bip_R_Index2",
    "J_Bip_R_Index3",
    "J_Bip_R_Middle1",
    "J_Bip_R_Middle2",
    "J_Bip_R_Middle3",
    "J_Bip_R_Ring1",
    "J_Bip_R_Ring2",
    "J_Bip_R_Ring3",
    "J_Bip_R_Little1",
    "J_Bip_R_Little2",
    "J_Bip_R_Little3",
    "J_Bip_R_Thumb1",
    "J_Bip_R_Thumb2",
  ];

  useFrame(() => {
    // --- VALIDACIÓN CRÍTICA ---
    if (!nodes || !materials) return;

    const suavizado = 0.12;
    const letras = texto ? texto.split("-") : [];
    const letraActual = letras[indiceLetra] || "";
    const senaInfo = senas[letraActual] || {};
    const poseInfo = senas.POSE_ESCUCHA || {};

    // 1. MOVIMIENTO DE HUESOS
    huesosControlados.forEach((nombre) => {
      const hueso = nodes[nombre];
      if (hueso) {
        let tx = 0,
          ty = 0,
          tz = 0;
        if (reproduciendo) {
          tx = senaInfo[nombre]?.x ?? poseInfo[nombre]?.x ?? 0;
          ty = senaInfo[nombre]?.y ?? poseInfo[nombre]?.y ?? 0;
          tz = senaInfo[nombre]?.z ?? poseInfo[nombre]?.z ?? 0;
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

    // 2. APLICACIÓN DE COLOR Y CONTORNO (2 TONOS MÁS OSCURO)
    // Buscamos dinámicamente para evitar errores si el nombre cambia
    Object.keys(materials).forEach((key) => {
      const mat = materials[key];
      if (key.includes("SKIN")) {
        mat.color.set("#d4a381"); // Tono piel (más oscuro que el blanco original)
        mat.roughness = 1; // Opaco para que las sombras se marquen más
        mat.metalness = 0;
      }
      if (key.includes("CLOTH")) {
        mat.roughness = 0.8;
      }
    });
  });

  // Lógica de intervalos para el texto
  useEffect(() => {
    let intervalo;
    if (reproduciendo && texto) {
      const letras = texto.split("-");
      intervalo = setInterval(() => {
        setIndiceLetra((prev) => (prev < letras.length - 1 ? prev + 1 : prev));
      }, 1000 / velocidad);
    } else {
      setIndiceLetra(0);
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

  return <primitive object={scene} position={[0, -1.0, 0]} scale={1.2} />;
}
