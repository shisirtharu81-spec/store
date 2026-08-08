import React, { useRef, useEffect, useMemo, Component, ReactNode } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import { Group } from 'three';
import { SkeletonUtils } from 'three-stdlib';

interface CharacterModelProps {
  url: string;
  animationName?: string;
  animationIndex?: number;
  scale?: number;
  position?: [number, number, number] | any;
  rotation?: [number, number, number] | any;
}

class ErrorBoundary extends Component<{ children: ReactNode, fallback?: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode, fallback?: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Error loading 3D model:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

function CharacterModelInner({ url, animationName, animationIndex, ...props }: CharacterModelProps) {
  const group = useRef<Group>(null);
  const { scene, animations } = useGLTF(url);
  const clone = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    if (actions) {
      const actionKeys = Object.keys(actions);
      if (actionKeys.length === 0) return;

      let actionToPlay;
      if (animationName && actions[animationName]) {
        actionToPlay = actions[animationName];
      } else if (animationIndex !== undefined && animationIndex < actionKeys.length) {
        actionToPlay = actions[actionKeys[animationIndex]];
      } else {
        // Play first animation by default if it exists
        actionToPlay = actions[actionKeys[0]];
      }

      if (actionToPlay) {
        actionToPlay.reset().fadeIn(0.5).play();
        return () => {
          actionToPlay?.fadeOut(0.5);
        };
      }
    }
  }, [actions, animationName, animationIndex]);

  return (
    <group ref={group} {...props}>
      <primitive object={clone} />
    </group>
  );
}

export function CharacterModel(props: CharacterModelProps) {
  return (
    <ErrorBoundary>
      <React.Suspense fallback={null}>
        <CharacterModelInner {...props} />
      </React.Suspense>
    </ErrorBoundary>
  );
}
