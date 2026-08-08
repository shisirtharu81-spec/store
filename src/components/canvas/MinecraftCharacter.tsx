import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { Float } from '@react-three/drei';

export interface MinecraftCharacterProps {
  role?: 'king' | 'knight' | 'pvp' | 'merchant' | 'wizard' | 'dragonrider';
  isFloating?: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  animationState?: 'idle' | 'walking' | 'flying' | 'attacking' | 'jumping';
}

export function MinecraftCharacter({
  role = 'pvp',
  isFloating = false,
  animationState = 'idle',
  ...props
}: MinecraftCharacterProps) {
  const group = useRef<Group>(null);
  const head = useRef<Group>(null);
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);
  const cape = useRef<Group>(null);
  const body = useRef<Group>(null);

  const config = {
    king: { main: '#fbbf24', sec: '#dc2626', skin: '#ffccaa', weapon: 'none', cape: true, crown: true, hat: false, wings: false },
    knight: { main: '#9ca3af', sec: '#4b5563', skin: '#ffccaa', weapon: 'sword', cape: false, crown: false, hat: false, wings: false },
    pvp: { main: '#06b6d4', sec: '#3b82f6', skin: '#ffccaa', weapon: 'sword', cape: true, crown: false, hat: false, wings: false },
    merchant: { main: '#a3e635', sec: '#4d7c0f', skin: '#8b5cf6', weapon: 'book', cape: false, crown: false, hat: false, wings: false },
    wizard: { main: '#8b5cf6', sec: '#4c1d95', skin: '#ffccaa', weapon: 'staff', cape: true, crown: false, hat: true, wings: false },
    dragonrider: { main: '#ef4444', sec: '#7f1d1d', skin: '#ffccaa', weapon: 'sword', cape: false, crown: false, hat: false, wings: true },
  }[role];

  const materialProps = { roughness: 0.2, metalness: 0.1 };
  const armorProps = { roughness: 0.1, metalness: 0.8, envMapIntensity: 2 };

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    
    if (body.current) {
      body.current.position.y = Math.sin(t * 2) * 0.05;
    }
    
    if (head.current) {
      const targetX = pointer.x * 0.5;
      const targetY = pointer.y * 0.5;
      head.current.rotation.y += (targetX - head.current.rotation.y) * 0.1;
      head.current.rotation.x += (-targetY - head.current.rotation.x) * 0.1;
    }

    if (cape.current) {
      cape.current.rotation.x = Math.sin(t * 3) * 0.1 + 0.2;
    }

    if (animationState === 'walking') {
      if (leftLeg.current) leftLeg.current.rotation.x = Math.sin(t * 8) * 0.5;
      if (rightLeg.current) rightLeg.current.rotation.x = -Math.sin(t * 8) * 0.5;
      if (leftArm.current) leftArm.current.rotation.x = -Math.sin(t * 8) * 0.5;
      if (rightArm.current) rightArm.current.rotation.x = Math.sin(t * 8) * 0.5;
    } else if (animationState === 'flying') {
      if (leftLeg.current) leftLeg.current.rotation.x = 0.2;
      if (rightLeg.current) rightLeg.current.rotation.x = -0.2;
      if (leftArm.current) leftArm.current.rotation.x = -Math.PI + 0.2;
      if (rightArm.current) rightArm.current.rotation.x = -Math.PI + 0.2;
      if (cape.current) cape.current.rotation.x = Math.PI / 3 + Math.sin(t * 10) * 0.1;
    } else if (animationState === 'attacking') {
      if (rightArm.current) rightArm.current.rotation.x = -Math.PI / 2 + Math.sin(t * 15) * 0.5;
      if (leftLeg.current) leftLeg.current.rotation.x = 0;
      if (rightLeg.current) rightLeg.current.rotation.x = 0;
      if (leftArm.current) leftArm.current.rotation.x = 0;
    } else if (animationState === 'jumping') {
      if (leftLeg.current) leftLeg.current.rotation.x = -0.3;
      if (rightLeg.current) rightLeg.current.rotation.x = 0.3;
      if (leftArm.current) leftArm.current.rotation.x = -Math.PI / 2;
      if (rightArm.current) rightArm.current.rotation.x = -Math.PI / 2;
    } else {
      if (leftLeg.current) leftLeg.current.rotation.x = 0;
      if (rightLeg.current) rightLeg.current.rotation.x = 0;
      if (leftArm.current) leftArm.current.rotation.x = 0;
      if (rightArm.current) rightArm.current.rotation.x = 0;
    }
  });

  const characterRig = (
    <group ref={group} {...props}>
      <group ref={body}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1, 1.5, 0.5]} />
          <meshStandardMaterial color={config.main} {...(role === 'knight' ? armorProps : materialProps)} />
        </mesh>
        
        {config.cape && (
          <group position={[0, 0.75, -0.3]} ref={cape}>
            <mesh position={[0, -0.75, -0.05]}>
              <boxGeometry args={[1, 1.5, 0.1]} />
              <meshStandardMaterial color={config.sec} {...materialProps} />
            </mesh>
          </group>
        )}

        {config.wings && (
          <group position={[0, 0.5, -0.3]}>
            <mesh position={[0.8, 0.2, -0.1]} rotation={[0, 0, 0.4]}>
              <boxGeometry args={[1.5, 0.8, 0.1]} />
              <meshStandardMaterial color="#7f1d1d" emissive="#7f1d1d" emissiveIntensity={0.5} />
            </mesh>
            <mesh position={[-0.8, 0.2, -0.1]} rotation={[0, 0, -0.4]}>
              <boxGeometry args={[1.5, 0.8, 0.1]} />
              <meshStandardMaterial color="#7f1d1d" emissive="#7f1d1d" emissiveIntensity={0.5} />
            </mesh>
          </group>
        )}

        <group ref={head} position={[0, 1.15, 0]}>
          <mesh>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={config.skin} {...materialProps} />
          </mesh>
          <mesh position={[-0.25, -0.1, 0.51]}>
             <boxGeometry args={[0.2, 0.15, 0.01]} />
             <meshBasicMaterial color="#fff" />
          </mesh>
          <mesh position={[-0.25, -0.1, 0.52]}>
             <boxGeometry args={[0.08, 0.08, 0.01]} />
             <meshBasicMaterial color={config.sec} />
          </mesh>
          <mesh position={[0.25, -0.1, 0.51]}>
             <boxGeometry args={[0.2, 0.15, 0.01]} />
             <meshBasicMaterial color="#fff" />
          </mesh>
          <mesh position={[0.25, -0.1, 0.52]}>
             <boxGeometry args={[0.08, 0.08, 0.01]} />
             <meshBasicMaterial color={config.sec} />
          </mesh>
          
          {config.crown && (
            <mesh position={[0, 0.6, 0]}>
              <boxGeometry args={[1.1, 0.4, 1.1]} />
              <meshStandardMaterial color="#fbbf24" metalness={1} roughness={0.2} emissive="#fbbf24" emissiveIntensity={0.5} />
            </mesh>
          )}

          {config.hat && (
            <group position={[0, 0.5, 0]}>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[1.4, 0.2, 1.4]} />
                <meshStandardMaterial color={config.sec} />
              </mesh>
              <mesh position={[0, 0.4, 0]}>
                <boxGeometry args={[0.8, 0.8, 0.8]} />
                <meshStandardMaterial color={config.sec} />
              </mesh>
            </group>
          )}
        </group>

        <group ref={leftArm} position={[0.75, 0.5, 0]}>
          <mesh position={[0, -0.5, 0]}>
            <boxGeometry args={[0.4, 1.4, 0.4]} />
            <meshStandardMaterial color={config.main} {...(role === 'knight' ? armorProps : materialProps)} />
          </mesh>
        </group>

        <group ref={rightArm} position={[-0.75, 0.5, 0]}>
          <mesh position={[0, -0.5, 0]}>
            <boxGeometry args={[0.4, 1.4, 0.4]} />
            <meshStandardMaterial color={config.main} {...(role === 'knight' ? armorProps : materialProps)} />
          </mesh>
          
          {config.weapon === 'sword' && (
             <mesh position={[0, -1.2, 0.4]} rotation={[Math.PI/2, 0, 0]}>
                <boxGeometry args={[0.1, 1.8, 0.3]} />
                <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2} toneMapped={false} />
             </mesh>
          )}
          {config.weapon === 'staff' && (
             <group position={[0, -1, 0.4]} rotation={[Math.PI/2, 0, 0]}>
                <mesh>
                   <boxGeometry args={[0.1, 2.5, 0.1]} />
                   <meshStandardMaterial color="#78350f" />
                </mesh>
                <mesh position={[0, 1.3, 0]}>
                   <boxGeometry args={[0.3, 0.3, 0.3]} />
                   <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={3} toneMapped={false} />
                </mesh>
             </group>
          )}
          {config.weapon === 'book' && (
             <mesh position={[0, -0.8, 0.4]} rotation={[Math.PI/4, Math.PI/4, 0]}>
                <boxGeometry args={[0.4, 0.5, 0.15]} />
                <meshStandardMaterial color="#fbbf24" />
             </mesh>
          )}
        </group>

        <group ref={leftLeg} position={[0.25, -0.75, 0]}>
          <mesh position={[0, -0.7, 0]}>
            <boxGeometry args={[0.4, 1.4, 0.4]} />
            <meshStandardMaterial color={config.sec} {...(role === 'knight' ? armorProps : materialProps)} />
          </mesh>
        </group>

        <group ref={rightLeg} position={[-0.25, -0.75, 0]}>
          <mesh position={[0, -0.7, 0]}>
            <boxGeometry args={[0.4, 1.4, 0.4]} />
            <meshStandardMaterial color={config.sec} {...(role === 'knight' ? armorProps : materialProps)} />
          </mesh>
        </group>
      </group>
    </group>
  );

  if (isFloating) {
     return (
        <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
           {characterRig}
        </Float>
     )
  }

  return characterRig;
}
