import { useLayoutEffect, useRef } from "react";
import { Object3D, type InstancedMesh } from "three";
import { C } from "@/components/scene/constants";

const SIZE = 4; // piso 4m x 4m
const N = 10; // casas por lado (0,4m cada)
const CELL = SIZE / N;
const TILE = CELL - 0.02; // sobra = rejunte

/** Posiciona as casas de uma cor do xadrez (parity 0 ou 1) no instancedMesh. */
function useCheckerCells(parity: 0 | 1) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new Object3D();
    let k = 0;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        if ((i + j) % 2 !== parity) continue;
        dummy.position.set(-SIZE / 2 + CELL / 2 + i * CELL, 0.001, -SIZE / 2 + CELL / 2 + j * CELL);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(k++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [parity]);
  return ref;
}

/** Piso grafite escuro em xadrez discreto (dois tons próximos, sem brilho). */
export function CheckerFloor() {
  const even = useCheckerCells(0);
  const odd = useCheckerCells(1);
  const count = (N * N) / 2;
  return (
    <group>
      {/* Base = rejunte; avança 10 cm para baixo das paredes (fundo e esquerda) para fechar as quinas */}
      <mesh position={[-0.05, -0.05, -0.05]} receiveShadow>
        <boxGeometry args={[SIZE + 0.1, 0.1, SIZE + 0.1]} />
        <meshStandardMaterial color={C.floor} roughness={0.8} />
      </mesh>
      <instancedMesh ref={even} args={[undefined, undefined, count]} receiveShadow frustumCulled={false}>
        <planeGeometry args={[TILE, TILE]} />
        <meshStandardMaterial color={C.tileA} roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={odd} args={[undefined, undefined, count]} receiveShadow frustumCulled={false}>
        <planeGeometry args={[TILE, TILE]} />
        <meshStandardMaterial color={C.tileB} roughness={0.4} />
      </instancedMesh>
    </group>
  );
}
