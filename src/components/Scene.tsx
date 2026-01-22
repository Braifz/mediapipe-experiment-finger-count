"use client";

import { Text3D } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";

const Scene = ({ number = 0 }: { number: number }) => {
  return (
    <Canvas camera={{ position: [0, -1, 10] }}>
      <ambientLight intensity={Math.PI / 2} />
      <spotLight
        position={[10, 10, 10]}
        angle={0.15}
        penumbra={1}
        decay={0}
        intensity={Math.PI}
      />
      <pointLight position={[-10, -10, -10]} decay={0} intensity={Math.PI} />
      <Text3D
        font="https://unpkg.com/three@0.160.0/examples/fonts/helvetiker_regular.typeface.json"
        size={5}
        height={0.2}
        curveSegments={12}
        bevelEnabled
        bevelThickness={0.02}
        bevelSize={0.02}
        bevelOffset={0}
        bevelSegments={5}
      >
        {number.toString()}
        <meshNormalMaterial />
      </Text3D>
    </Canvas>
  );
};

export default Scene;
