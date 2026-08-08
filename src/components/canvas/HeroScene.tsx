import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sparkles, Box, Octahedron, Instance, Instances, PerspectiveCamera } from '@react-three/drei';
import { Group, MathUtils } from 'three';
import { MinecraftCharacter } from './MinecraftCharacter';
import { CharacterModel } from './CharacterModel';

function ParallaxGroup({ children }: { children: React.ReactNode }) {
  const group = useRef<Group>(null);
  
  useFrame((state) => {
    if (group.current) {
      // Small parallax movement based on mouse
      const targetX = (state.pointer.x * Math.PI) / 20;
      const targetY = (state.pointer.y * Math.PI) / 20;
      
      // Also factor in window scroll for extra scroll animation!
      const scrollY = window.scrollY || 0;
      const scrollOffset = scrollY * 0.005;
      
      group.current.rotation.y += (targetX - group.current.rotation.y) * 0.05;
      group.current.rotation.x += (-targetY - group.current.rotation.x) * 0.05;
      group.current.position.y = scrollOffset; // Move the whole group up as we scroll down
    }
  });

  return <group ref={group}>{children}</group>;
}

export function EndCrystal({ position, scale = 1 }: { position: [number, number, number], scale?: number }) {
  const innerRef = useRef<Group>(null);
  const outerRef = useRef<Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (innerRef.current) {
      innerRef.current.rotation.y = t * 2;
      innerRef.current.rotation.x = t;
    }
    if (outerRef.current) {
      outerRef.current.rotation.y = -t;
      outerRef.current.rotation.x = -t * 0.5;
    }
  });
  return (
    <Float position={position} speed={2} floatIntensity={1} rotationIntensity={1}>
      <group scale={scale}>
        <Box args={[1, 0.2, 1]} position={[0, -0.6, 0]}>
          <meshStandardMaterial color="#110524" roughness={0.9} />
        </Box>
        <Box args={[0.8, 0.1, 0.8]} position={[0, -0.45, 0]}>
          <meshStandardMaterial color="#f87171" emissive="#f87171" emissiveIntensity={2} toneMapped={false} />
        </Box>
        <group ref={outerRef}>
          <Box args={[0.8, 0.8, 0.8]}>
            <meshStandardMaterial color="#d8b4fe" transparent opacity={0.3} roughness={0.1} metalness={0.8} />
          </Box>
        </group>
        <group ref={innerRef}>
          <Octahedron args={[0.5]}>
            <meshStandardMaterial color="#e879f9" emissive="#e879f9" emissiveIntensity={2} toneMapped={false} />
          </Octahedron>
        </group>
      </group>
    </Float>
  );
}

export function Diamond({ position, scale = 1, rotation = [0, 0, 0] }: any) {
  const ref = useRef<Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.y = t;
      ref.current.position.y = position[1] + Math.sin(t * 2 + position[0]) * 0.5;
    }
  });
  return (
    <group position={position} scale={scale} rotation={rotation} ref={ref}>
      <mesh position={[0, 0.5, 0]}>
        <coneGeometry args={[0.5, 1, 4]} />
        <meshStandardMaterial color="#4ade80" metalness={0.8} roughness={0.2} emissive="#4ade80" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, -0.5, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.5, 1, 4]} />
        <meshStandardMaterial color="#38bdf8" metalness={0.8} roughness={0.2} emissive="#38bdf8" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

export function FloatingBlock({ position, scale = 1, color = "#8b5cf6" }: any) {
  const ref = useRef<Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.x = t * 0.5;
      ref.current.rotation.y = t * 0.3;
      ref.current.position.y = position[1] + Math.sin(t + position[0]) * 0.5;
    }
  });
  return (
    <group position={position} scale={scale} ref={ref}>
      <Box args={[1, 1, 1]}>
        <meshStandardMaterial color={color} roughness={0.8} metalness={0.2} />
      </Box>
    </group>
  );
}

export function ObsidianBlocks() {
  const blocks = React.useMemo(() => {
    return Array.from({ length: 15 }).map(() => ({
      position: [
        MathUtils.randFloatSpread(40),
        MathUtils.randFloatSpread(30),
        MathUtils.randFloatSpread(20) - 10
      ] as [number, number, number],
      rotation: [
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      ] as [number, number, number],
      scale: MathUtils.randFloat(0.5, 2.5)
    }));
  }, []);
  return (
    <Instances limit={15}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#0f0518" roughness={0.8} metalness={0.2} />
      {blocks.map((props, i) => (
        <Float key={i} speed={0.5} floatIntensity={0.5} rotationIntensity={0.5} position={props.position}>
          <group rotation={props.rotation} scale={props.scale}>
            <Instance />
          </group>
        </Float>
      ))}
    </Instances>
  );
}

export function EnderDragon({ position }: { position: [number, number, number] }) {
  const group = useRef<Group>(null);
  const leftWing = useRef<Group>(null);
  const rightWing = useRef<Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.position.y = Math.sin(t) * 1;
      group.current.rotation.z = Math.sin(t * 0.5) * 0.1;
    }
    if (leftWing.current && rightWing.current) {
      leftWing.current.rotation.z = Math.sin(t * 4) * 0.5 + 0.5;
      rightWing.current.rotation.z = -Math.sin(t * 4) * 0.5 - 0.5;
    }
  });

  return (
    <group position={position} scale={2} rotation={[0, -Math.PI / 4, 0]}>
      <group ref={group}>
        <Box args={[1.5, 1, 4]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#111" roughness={0.8} />
        </Box>
        <Box args={[1, 1, 1.5]} position={[0, 0.5, 2.5]}>
          <meshStandardMaterial color="#111" roughness={0.8} />
        </Box>
        <Box args={[0.2, 0.2, 0.1]} position={[0.4, 0.6, 3.26]}>
          <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={5} toneMapped={false} />
        </Box>
        <Box args={[0.2, 0.2, 0.1]} position={[-0.4, 0.6, 3.26]}>
          <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={5} toneMapped={false} />
        </Box>
        <group position={[0.75, 0.5, 0]} ref={leftWing}>
          <Box args={[4, 0.1, 2]} position={[2, 0, 0]}>
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </Box>
        </group>
        <group position={[-0.75, 0.5, 0]} ref={rightWing}>
          <Box args={[4, 0.1, 2]} position={[-2, 0, 0]}>
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </Box>
        </group>
        <Box args={[0.5, 0.5, 3]} position={[0, 0, -3.5]}>
          <meshStandardMaterial color="#111" roughness={0.8} />
        </Box>
      </group>
    </group>
  );
}

export function HeroScene({ useRealGLB }: { useRealGLB: boolean }) {
  const [settings, setSettings] = React.useState<any>(null);

  React.useEffect(() => {
    fetch('/api/settings/hero')
      .then(res => res.json())
      .then(data => setSettings(data))
      .catch(console.error);
  }, []);

  if (!settings) return null;

  const { playerModelId, dragonModelId, mobModelId, crystalModelId, environmentModelId, playerSettings, dragonSettings, mobSettings, crystalSettings, environmentSettings } = settings;

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 15]} fov={60} />
      <ambientLight intensity={0.4} color="#4c1d95" />
      <directionalLight position={[10, 20, 10]} intensity={1.5} color="#a855f7" />
      <pointLight position={[-10, -10, -10]} intensity={2} color="#38bdf8" />
      
      {/* Soft Purple Rim Lighting */}
      <spotLight position={[0, 5, -10]} intensity={5} color="#d8b4fe" distance={50} angle={0.5} penumbra={1} />
      
      {/* Volumetric Fog */}
      <fog attach="fog" args={['#1e0a3c', 10, 50]} />

      <ParallaxGroup>
        {/* Environment Model if any */}
        {environmentModelId && (
           <CharacterModel url={environmentModelId} position={environmentSettings.position} scale={environmentSettings.scale} rotation={environmentSettings.rotation} />
        )}

        {/* Player Model */}
        {playerModelId ? (
          <CharacterModel url={playerModelId} animationName="idle" position={playerSettings.position} scale={playerSettings.scale} rotation={playerSettings.rotation} />
        ) : (
          <MinecraftCharacter position={playerSettings.position} scale={playerSettings.scale} rotation={playerSettings.rotation} isFloating role="king" animationState="idle" />
        )}

        {/* Dragon Model */}
        {dragonModelId ? (
          <CharacterModel url={dragonModelId} animationName="flying" position={dragonSettings.position} scale={dragonSettings.scale} rotation={dragonSettings.rotation} />
        ) : (
          <EnderDragon position={dragonSettings.position} />
        )}

        {/* Mob Model (replaces Enderman if set) */}
        {mobModelId ? (
          <CharacterModel url={mobModelId} animationName="idle" position={mobSettings.position} scale={mobSettings.scale} rotation={mobSettings.rotation} />
        ) : (
          <MinecraftCharacter position={mobSettings.position} scale={mobSettings.scale} rotation={mobSettings.rotation} isFloating role="wizard" animationState="idle" />
        )}

        {/* Crystal Model (replaces EndCrystal if set) */}
        {crystalModelId ? (
          <CharacterModel url={crystalModelId} animationName="idle" position={crystalSettings.position} scale={crystalSettings.scale} rotation={crystalSettings.rotation} />
        ) : (
          <EndCrystal position={crystalSettings.position} scale={crystalSettings.scale} />
        )}

        {/* Other built-in mobs (keep these for background fill if custom models aren't full replacements) */}
        {!mobModelId && (
          <>
            <MinecraftCharacter position={[8, 5, -8]} scale={1.2} rotation={[0.2, -1, 0]} isFloating role="knight" animationState="jumping" />
            <MinecraftCharacter position={[-10, 6, -15]} scale={1.5} rotation={[0.2, 0.5, 0]} isFloating role="pvp" animationState="flying" />
          </>
        )}
      </ParallaxGroup>
    </>
  );
}