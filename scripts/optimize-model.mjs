import { readFile, writeFile } from "node:fs/promises";
import { MeshoptSimplifier } from "meshoptimizer/simplifier";

const sourcePath = process.argv[2] ?? "public/models/male.obj";
const outputPath = process.argv[3] ?? "public/models/male-web.obj";
const targetTriangleCount = Number(process.argv[4] ?? 50000);

const source = await readFile(sourcePath, "utf8");
const positions = [];
const indices = [];

for (const line of source.split(/\r?\n/)) {
  if (line.startsWith("v ")) {
    const [, x, y, z] = line.trim().split(/\s+/);
    positions.push(Number(x), Number(y), Number(z));
  } else if (line.startsWith("f ")) {
    const face = line
      .trim()
      .split(/\s+/)
      .slice(1)
      .map((token) => Number(token.split("/")[0]) - 1);
    for (let index = 1; index < face.length - 1; index += 1) {
      indices.push(face[0], face[index], face[index + 1]);
    }
  }
}

await MeshoptSimplifier.ready;

const sourcePositions = new Float32Array(positions);
const sourceIndices = new Uint32Array(indices);
const targetIndexCount = Math.min(sourceIndices.length, targetTriangleCount * 3);
let [simplified, error] = MeshoptSimplifier.simplify(
  sourceIndices,
  sourcePositions,
  3,
  targetIndexCount,
  0.02,
  ["Permissive", "Regularize"],
);

if (simplified.length > targetIndexCount * 1.1) {
  [simplified, error] = MeshoptSimplifier.simplifySloppy(
    sourceIndices,
    sourcePositions,
    3,
    null,
    targetIndexCount,
    0.02,
  );
}

const [remap, vertexCount] = MeshoptSimplifier.compactMesh(simplified);
const compactPositions = new Float32Array(vertexCount * 3);

for (let sourceIndex = 0; sourceIndex < remap.length; sourceIndex += 1) {
  const targetIndex = remap[sourceIndex];
  if (targetIndex >= vertexCount) continue;
  compactPositions[targetIndex * 3] = sourcePositions[sourceIndex * 3];
  compactPositions[targetIndex * 3 + 1] = sourcePositions[sourceIndex * 3 + 1];
  compactPositions[targetIndex * 3 + 2] = sourcePositions[sourceIndex * 3 + 2];
}

const output = [
  "# FitOS browser model generated from the supplied static OBJ",
  `# ${vertexCount} vertices, ${simplified.length / 3} triangles, simplification error ${error.toFixed(6)}`,
];

for (let index = 0; index < compactPositions.length; index += 3) {
  output.push(`v ${compactPositions[index].toFixed(6)} ${compactPositions[index + 1].toFixed(6)} ${compactPositions[index + 2].toFixed(6)}`);
}

for (let index = 0; index < simplified.length; index += 3) {
  output.push(`f ${simplified[index] + 1} ${simplified[index + 1] + 1} ${simplified[index + 2] + 1}`);
}

await writeFile(outputPath, `${output.join("\n")}\n`);

console.log(`Optimized ${sourcePath}`);
console.log(`Source: ${sourcePositions.length / 3} vertices, ${sourceIndices.length / 3} triangles`);
console.log(`Output: ${vertexCount} vertices, ${simplified.length / 3} triangles`);
console.log(`Simplification error: ${error.toFixed(6)}`);
console.log(`Wrote ${outputPath}`);
