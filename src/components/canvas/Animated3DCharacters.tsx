import React from 'react';
import * as THREE from 'three';
import { View, PerspectiveCamera, Sparkles, Float, Box, Octahedron } from '@react-three/drei';
import { EffectComposer, Bloom, DepthOfField, Vignette } from '@react-three/postprocessing';
import { Canvas, useFrame } from '@react-three/fiber';
import { CharacterModel } from './CharacterModel';
import { MinecraftCharacter } from './MinecraftCharacter';
import { HeroScene } from './HeroScene';







export function Animated3DCharacters() {
  // Toggle this to true when real GLB models are added to the public folder
  const useRealGLB = false;

  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-30">
      <Canvas 
        eventSource={document.body}
        className="pointer-events-none"
        gl={{ antialias: false, alpha: true }}
      >
        
        <View track={document.getElementById('view-hero') as any}>
           <HeroScene useRealGLB={useRealGLB} />
        </View>

        <View track={document.getElementById('view-gamemodes') as any}>
           <PerspectiveCamera makeDefault position={[0, 0, 8]} />
           <ambientLight intensity={0.5} />
           <pointLight position={[0, -2, 2]} intensity={5} color="#06b6d4" distance={10} />
           {useRealGLB ? (
             <CharacterModel url="/models/knight.glb" animationName="jumping" scale={1} rotation={[0, 0.5, 0]} />
           ) : (
             <MinecraftCharacter scale={1} rotation={[0, 0.5, 0]} role="knight" animationState="jumping" isFloating />
           )}
           <Sparkles count={10} scale={8} size={3} speed={0.2} opacity={0.3} color="#f87171" />
        </View>

        <View track={document.getElementById('view-ranking') as any}>
           <PerspectiveCamera makeDefault position={[0, 0, 8]} />
           <ambientLight intensity={0.5} />
           <pointLight position={[0, 2, 2]} intensity={5} color="#22c55e" distance={10} />
           {useRealGLB ? (
             <CharacterModel url="/models/pvp.glb" animationName="attacking" scale={1.2} rotation={[0, -0.6, 0]} />
           ) : (
             <MinecraftCharacter scale={1.2} rotation={[0, -0.6, 0]} role="pvp" animationState="attacking" isFloating />
           )}
           <Sparkles count={15} scale={8} size={3} speed={0.5} opacity={0.3} color="#4ade80" />
        </View>

        <View track={document.getElementById('view-shop') as any}>
           <PerspectiveCamera makeDefault position={[0, 0, 8]} />
           <ambientLight intensity={0.5} />
           <pointLight position={[0, 0, 2]} intensity={10} color="#a855f7" distance={15} />
           {useRealGLB ? (
             <CharacterModel url="/models/merchant.glb" animationName="walking" scale={1.3} rotation={[0.2, 0, 0]} />
           ) : (
             <MinecraftCharacter scale={1.3} rotation={[0.2, 0, 0]} role="merchant" animationState="walking" isFloating />
           )}
           <Sparkles count={10} scale={12} size={5} speed={0.8} opacity={0.8} color="#d8b4fe" />
        </View>

        <View track={document.getElementById('view-faq') as any}>
           <PerspectiveCamera makeDefault position={[0, 0, 8]} />
           <ambientLight intensity={0.5} />
           <pointLight position={[0, 0, 2]} intensity={10} color="#38bdf8" distance={15} />
           {useRealGLB ? (
             <CharacterModel url="/models/wizard.glb" animationName="idle" scale={1.3} rotation={[0.2, -0.2, 0]} />
           ) : (
             <MinecraftCharacter scale={1.3} rotation={[0.2, -0.2, 0]} role="wizard" animationState="idle" isFloating />
           )}
           <Sparkles count={10} scale={12} size={5} speed={0.8} opacity={0.8} color="#38bdf8" />
        </View>

        <View track={document.getElementById('view-footer') as any}>
           <PerspectiveCamera makeDefault position={[0, 0, 8]} />
           <ambientLight intensity={0.5} />
           <pointLight position={[0, 0, 2]} intensity={10} color="#ef4444" distance={15} />
           {useRealGLB ? (
             <CharacterModel url="/models/dragonrider.glb" animationName="flying" scale={1.5} rotation={[0.2, 0, 0]} />
           ) : (
             <MinecraftCharacter scale={1.5} rotation={[0.2, 0, 0]} role="dragonrider" animationState="flying" isFloating />
           )}
           <Sparkles count={10} scale={12} size={5} speed={0.8} opacity={0.8} color="#ef4444" />
        </View>

        <EffectComposer>
          <Bloom luminanceThreshold={0.5} mipmapBlur intensity={1.5} />
          
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
