import fs from 'fs';

try {
  const file = fs.readFileSync('./public/avatar.vrm');
  // VRM is a GLB file. GLB has a 12 byte header, then JSON chunk, then BIN chunk.
  const magic = file.toString('utf8', 0, 4);
  if (magic !== 'glTF') throw new Error('Not a glTF');
  
  const jsonChunkLength = file.readUInt32LE(12);
  const jsonChunkType = file.toString('utf8', 16, 20);
  if (jsonChunkType !== 'JSON') throw new Error('First chunk missing JSON format');
  
  const jsonStr = file.toString('utf8', 20, 20 + jsonChunkLength);
  const gltf = JSON.parse(jsonStr);
  
  console.log("Nodes mapped to names:");
  const names = gltf.nodes.map(n => n.name).filter(n => n && n.includes('Arm') || n.includes('Index') || n.includes('Bip'));
  console.log(names.slice(0, 50));
} catch (e) {
  console.error("Error:", e);
}
