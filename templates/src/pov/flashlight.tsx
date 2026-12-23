// A flashlight for the rod grip (hands.ts rodGrip, acts.ts holdRod): it lies along the grip's y axis, the beam leaves along -y.
import React from "react";
import * as THREE from "three";
import { coreMat, cylG, M } from "../engine/core/kit";
const R = Math.PI / 2;
export const Flashlight: React.FC<{ /** 0..1 */ on: number; radius?: number; intensity?: number; /** half the cone, radians */ angle?: number; /** metres the light starts behind the torch's head: a wider pool on something very close */ back?: number }> = ({ on, radius = 0.0165, intensity = 16, angle = 0.36, back = 0 }) => {
  const [aim] = React.useState(() => new THREE.Object3D());
  return (
    <group userData={{ solid: "fp" }}>
      <M g={cylG(radius, radius, 0.135, 24)} c="#23262e" tex="metal" p={[0, -0.0195, 0]} cast={false} /><M g={cylG(radius * 1.04, radius * 1.04, 0.012, 24)} c="#8a6a2c" p={[0, 0.0405, 0]} cast={false} />
      <M g={cylG(radius * 1.05, 0.027, 0.045, 28)} c="#2c303a" tex="metal" p={[0, -0.106, 0]} cast={false} />
      <mesh geometry={cylG(0.0235, 0.0235, 0.002, 28)} material={coreMat("#fff2d0", 0.15 + 2 * on)} position={[0, -0.1295, 0]} userData={{ outline: false }} />
      <primitive object={aim} position={[0, -4, 0]} />
      <spotLight position={[0, back - 0.14, 0]} target={aim} angle={angle} penumbra={0.55} color="#ffeec8" intensity={intensity * on} distance={9} decay={1.6} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.0008} rotation={[R, 0, 0]} />
    </group>
  );
};
