// Utilidad para medir distancias 3D entre 2 puntos (Landmarks)
function getDist(p1, p2) {
  return Math.sqrt(
    Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2) + Math.pow(p1.z - p2.z, 2)
  );
}

// Verifica si un dedo está estirado o contraído hacia la palma
function isFingerExtended(landmarks, tipIdx, pipIdx) {
  const wrist = landmarks[0];
  const tipDist = getDist(landmarks[tipIdx], wrist);
  const pipDist = getDist(landmarks[pipIdx], wrist);
  // Si la punta está sustancialmente más lejos de la muñeca que el nudillo intermedio, está estirado.
  return tipDist > pipDist * 1.1;
}

export function detectSignLSM(landmarks) {
  if (!landmarks || landmarks.length !== 21) return null;

  const wrist = landmarks[0];
  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const ringTip = landmarks[16];
  const pinkyTip = landmarks[20];

  // Identificar el estado de estiramiento de cada dedo
  const indexExt = isFingerExtended(landmarks, 8, 6);
  const middleExt = isFingerExtended(landmarks, 12, 10);
  const ringExt = isFingerExtended(landmarks, 16, 14);
  const pinkyExt = isFingerExtended(landmarks, 20, 18);
  
  // El pulgar requiere lógica especial: calcular distancia al nudillo del meñique (si está adentro o afuera)
  const thumbToPinkyBase = getDist(thumbTip, landmarks[17]);
  const thumbToIndexBase = getDist(thumbTip, landmarks[5]);
  const thumbExt = thumbToPinkyBase > 0.15; // Aproximación según la media de tamaños proporcionales

  // Distancias especiales entre yemas
  const indexMiddleDist = getDist(indexTip, middleTip);
  const thumbIndexDist = getDist(thumbTip, indexTip);

  // --- LÓGICAS HEURÍSTICAS DEL ABECEDARIO LSM (Primer Grupo) ---

  // L: Indice y Pulgar estirados, los demás cerrados
  if (indexExt && thumbExt && !middleExt && !ringExt && !pinkyExt) {
    return "L";
  }

  // I: Solo meñique estirado
  if (!indexExt && !middleExt && !ringExt && pinkyExt && !thumbExt) {
    return "I";
  }

  // U: Indice y Medio estirados y pegados, los demás cerrados
  if (indexExt && middleExt && !ringExt && !pinkyExt && indexMiddleDist < 0.05) {
    return "U";
  }

  // V: Indice y Medio estirados y separados, los demás cerrados
  if (indexExt && middleExt && !ringExt && !pinkyExt && indexMiddleDist >= 0.05) {
    return "V";
  }

  // W: Indice, Medio y Anular estirados
  if (indexExt && middleExt && ringExt && !pinkyExt) {
    return "W";
  }

  // B: Todos los dedos estirados excepto el pulgar (guardado en la palma)
  if (indexExt && middleExt && ringExt && pinkyExt && !thumbExt) {
    return "B";
  }

  // A: Puño cerrado, pulgar a un lado (apuntando ligeramente arriba)
  if (!indexExt && !middleExt && !ringExt && !pinkyExt && thumbExt) {
    // Es complejo diferenciar S, A, T. A tiene el pulgar en el lateral de la mano
    if (getDist(thumbTip, landmarks[5]) < 0.1) {
      return "A";
    }
  }

  // O: Indice tocando al pulgar (Círculo), otros dedos curvos (no tan extendidos)
  if (thumbIndexDist < 0.04 && !middleExt && !ringExt && !pinkyExt) {
      return "O";
  }

  // E: Dedos contraídos como garra, no cerrados en puño totalmente
  if (!indexExt && !middleExt && !ringExt && !pinkyExt && !thumbExt) {
      // Como heurística básica si no es A o S (para una demo de prototipo), asume E o S
      // Usaremos una regla de distancia si los dedos están muy apretados
      if(getDist(indexTip, wrist) > 0.1) return "E";
      return "S"; 
  }

  return null;
}

// -------------------------------------------------------------
// KNN: MOTOR DE ENTRENAMIENTO LOCAL (Machine Learning en Navegador)
// -------------------------------------------------------------

export function normalizeLandmarks(landmarks, poseInfo = null) {
  // 1. Usar el Pecho (Cuerpo) como Origen en lugar de la Muñeca Constante
  let originX = landmarks[0].x;
  let originY = landmarks[0].y;
  let originZ = landmarks[0].z;

  if (poseInfo && poseInfo.length > 12) {
      // Centro Holístico: Promedio entre la Nariz (0) y el centro del Pecho (11, 12)
      const midHombrosX = (poseInfo[11].x + poseInfo[12].x) / 2;
      const midHombrosY = (poseInfo[11].y + poseInfo[12].y) / 2;
      const midHombrosZ = (poseInfo[11].z + poseInfo[12].z) / 2;

      originX = (poseInfo[0].x + midHombrosX) / 2;
      originY = (poseInfo[0].y + midHombrosY) / 2;
      originZ = (poseInfo[0].z + midHombrosZ) / 2;
  }

  let maxDist = 0;
  
  // 2. Mover todos los puntos respecto al Pecho y calcular distancia escalar
  const shifted = landmarks.map(lm => {
    const dx = lm.x - originX;
    const dy = lm.y - originY;
    const dz = lm.z - originZ;
    const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
    if (dist > maxDist) maxDist = dist;
    return {x: dx, y: dy, z: dz};
  });
  
  // 3. Normalizar el tamaño de la mano dividiendo por maxDist (escala 0.0 a 1.0)
  return shifted.map(lm => ({
    x: lm.x / maxDist,
    y: lm.y / maxDist,
    z: lm.z / maxDist
  }));
}

export function detectFromTrained(currentLandmarks, trainedDictionary, currentPose = null) {
  if (!currentLandmarks || Object.keys(trainedDictionary).length === 0) return null;
  
  // Enviamos la postura del cuerpo actual para calibrar con el Pecho
  const currentNormalized = normalizeLandmarks(currentLandmarks, currentPose);
  let bestMatch = null;
  let minError = Infinity;
  
  // Buscamos la seña guardada que más se parezca a la postura actual
  for (const [signName, patterns] of Object.entries(trainedDictionary)) {
    patterns.forEach(savedPattern => {
        // ERROR FIX: Omitir si es un patrón Dinámico (3 Bins), ya que aquí evaluamos fotos Estáticas (21 puntos)
        if (savedPattern.length !== 21) return;

        let error = 0;
        // Distancia Euclidiana entre los 21 puntos
        for (let i = 0; i < 21; i++) {
           error += Math.sqrt(
             Math.pow(currentNormalized[i].x - savedPattern[i].x, 2) + 
             Math.pow(currentNormalized[i].y - savedPattern[i].y, 2) + 
             Math.pow(currentNormalized[i].z - savedPattern[i].z, 2)
           );
        }
        const avgError = error / 21;
        
        if (avgError < minError) {
           minError = avgError;
           bestMatch = signName;
        }
    });
  }
  
  // Umbral de tolerancia. Si el error es mayor a 0.25, la postura es desconocida.
  if (minError > 0.25) return null; 
  
  return bestMatch;
}

// -------------------------------------------------------------
// SECUENCIAS: MOTOR TIME-SERIES PARA SEÑAS EN MOVIMIENTO (J, Z)
// -------------------------------------------------------------

function avgLandmarks(frames) {
  const result = [];
  for (let p = 0; p < 21; p++) {
    result[p] = {x: 0, y: 0, z: 0};
    for (let f = 0; f < frames.length; f++) {
      result[p].x += frames[f][p].x;
      result[p].y += frames[f][p].y;
      result[p].z += frames[f][p].z;
    }
    result[p].x /= frames.length;
    result[p].y /= frames.length;
    result[p].z /= frames.length;
  }
  return result;
}

export function compressToTemporalBins(framesBuffer, binCount = 5) {
  if (!framesBuffer || framesBuffer.length < binCount) return null;
  const binSize = Math.floor(framesBuffer.length / binCount);
  const bins = [];
  for (let i = 0; i < binCount; i++) {
    const start = i * binSize;
    const end = (i === binCount - 1) ? framesBuffer.length : start + binSize;
    bins.push(avgLandmarks(framesBuffer.slice(start, end)));
  }
  return bins;
}

export function normalizeSequence(sequenceBins, initialPoseInfo = null) {
  // La clave del movimiento: Normalizamos respecto al PECHO si está disponible.
  let originX = sequenceBins[0][0].x; 
  let originY = sequenceBins[0][0].y;
  let originZ = sequenceBins[0][0].z;

  if (initialPoseInfo && initialPoseInfo.length > 12) {
      const midHombrosX = (initialPoseInfo[11].x + initialPoseInfo[12].x) / 2;
      const midHombrosY = (initialPoseInfo[11].y + initialPoseInfo[12].y) / 2;
      const midHombrosZ = (initialPoseInfo[11].z + initialPoseInfo[12].z) / 2;

      originX = (initialPoseInfo[0].x + midHombrosX) / 2;
      originY = (initialPoseInfo[0].y + midHombrosY) / 2;
      originZ = (initialPoseInfo[0].z + midHombrosZ) / 2;
  }

  let maxDist = 0;
  
  const shiftedBins = sequenceBins.map(bin => {
    return bin.map(lm => {
      const dx = lm.x - originX;
      const dy = lm.y - originY;
      const dz = lm.z - originZ;
      const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
      if (dist > maxDist) maxDist = dist;
      return {x: dx, y: dy, z: dz};
    });
  });
  
  if (maxDist === 0) maxDist = 1;
  return shiftedBins.map(bin => 
    bin.map(lm => ({ x: lm.x/maxDist, y: lm.y/maxDist, z: lm.z/maxDist }))
  );
}

export function detectDynamicFromTrained(rawHistory, trainedDictionary, initialPose = null) {
  if (!rawHistory || rawHistory.length < 15 || Object.keys(trainedDictionary).length === 0) return null;
  
  let bestMatch = null;
  let minError = Infinity;

  // Cache para bins calculados (para no repetir cálculos de binCount idénticos)
  const binsCache = {};
  
  for (const [signName, patterns] of Object.entries(trainedDictionary)) {
    patterns.forEach(savedPattern => {
        // Detectar si es un patrón dinámico y de qué resolución (3 o 5 bins)
        const L = savedPattern.length;
        if (L !== 3 && L !== 5) return;
        
        // Obtener o calcular los bins para esta longitud específica
        if (!binsCache[L]) {
           const bins = compressToTemporalBins(rawHistory, L);
           binsCache[L] = bins ? normalizeSequence(bins, initialPose) : null;
        }
        
        const currentRef = binsCache[L];
        if (!currentRef) return;

        let error = 0;
        let pointsComparados = 0;
        
        for (let b = 0; b < L; b++) { 
          for (let i = 0; i < 21; i++) { 
             error += Math.sqrt(
               Math.pow(currentRef[b][i].x - savedPattern[b][i].x, 2) + 
               Math.pow(currentRef[b][i].y - savedPattern[b][i].y, 2) + 
               Math.pow(currentRef[b][i].z - savedPattern[b][i].z, 2)
             );
             pointsComparados++;
          }
        }
        
        const avgError = error / pointsComparados;
        if (avgError < minError) {
           minError = avgError;
           bestMatch = signName;
        }
    });
  }
  
  if (minError > 0.50) return null; 
  return bestMatch;
}
