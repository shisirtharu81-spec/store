import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Box, Edges } from '@react-three/drei';
import { Group, MathUtils } from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const NUM_BLOCKS = 20;

function Blocks() {
  const group = useRef<Group>(null);
  
  // Create randomized blocks
  const blocks = React.useMemo(() => {
    return Array.from({ length: NUM_BLOCKS }).map(() => ({
      position: [
        MathUtils.randFloatSpread(30),
        MathUtils.randFloatSpread(30),
        MathUtils.randFloatSpread(15) - 5
      ] as [number, number, number],
      rotation: [
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      ] as [number, number, number],
      scale: MathUtils.randFloat(0.3, 1.2),
      // Minecraft-y colors (emerald, diamond, gold, redstone, obsidian, dirt, amethyst)
      color: ['#10b981', '#38bdf8', '#fbbf24', '#ef4444', '#1f2937', '#84cc16', '#a855f7'][Math.floor(Math.random() * 7)],
    }));
  }, []);

  useFrame((state, delta) => {
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    if (group.current) {
      // Parallax upward as we scroll down
      group.current.position.y = scrollY * 0.005;
      
      // Auto-rotation combined with scroll rotation
      group.current.rotation.y = scrollY * 0.0002 + state.clock.elapsedTime * 0.1;
      group.current.rotation.x = scrollY * 0.0001 + state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <group ref={group}>
      {blocks.map((b, i) => (
        <Float key={i} speed={1.5} rotationIntensity={1.5} floatIntensity={2} position={b.position}>
          <Box args={[1, 1, 1]} rotation={b.rotation} scale={b.scale}>
            <meshStandardMaterial color={b.color} roughness={0.7} metalness={0.2} />
            <Edges scale={1.01} color="#000000" />
          </Box>
        </Float>
      ))}
    </group>
  );
}

export function FloatingBlocks() {
  return (
    <div className="fixed inset-0 pointer-events-none z-10 opacity-30">
      <Canvas camera={{ position: [0, 0, 15], fov: 60 }} gl={{ alpha: true, antialias: false }}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 10]} intensity={1.5} color="#c084fc" />
        <directionalLight position={[-10, -10, -10]} intensity={0.8} color="#38bdf8" />
        <Blocks />
      </Canvas>
    </div>
  );
}
