"use client";

import { Suspense, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  Bounds,
  Center,
  ContactShadows,
  Environment,
  Html,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import { Model } from "@/Test glb.jsx";
import type { BoxFaceDesigns, BoxFaceName } from "@/types/box";

export type BoxViewerProps = {
  boxColor: string;
  faceDesigns: BoxFaceDesigns;
  modelScale: number;
  onAddLogoRequest: (face: BoxFaceName) => void;
  selectedFace: BoxFaceName | null;
  onSelectedFaceChange: (face: BoxFaceName | null) => void;
  onWallViewRequest: (face: BoxFaceName) => void;
  wallViewFace: BoxFaceName | null;
};

const FACE_CAMERA_POSITIONS: Record<BoxFaceName, [number, number, number]> = {
  front: [0, 0.35, 6],
  right: [6, 0.35, 0],
  left: [-6, 0.35, 0],
  top: [0, 6, 0.25],
  back: [0, 0.35, -6],
  bottom: [0, -6, 0.25],
};

type OrbitControlsState = {
  target: THREE.Vector3;
  update: () => void;
};

function FaceCameraRig({ wallViewFace }: { wallViewFace: BoxFaceName | null }) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as unknown as
    | OrbitControlsState
    | null;

  useEffect(() => {
    if (!wallViewFace) {
      return;
    }

    camera.position.set(...FACE_CAMERA_POSITIONS[wallViewFace]);
    camera.lookAt(0, 0, 0);
    controls?.target.set(0, 0, 0);
    controls?.update();
  }, [camera, controls, wallViewFace]);

  return null;
}

function ViewerFallback() {
  return (
    <Html center>
      <div className="rounded border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-600 shadow-sm">
        Loading model
      </div>
    </Html>
  );
}

export default function BoxViewer({
  boxColor,
  faceDesigns,
  modelScale,
  onAddLogoRequest,
  selectedFace,
  onSelectedFaceChange,
  onWallViewRequest,
  wallViewFace,
}: BoxViewerProps) {
  return (
    <div className="h-full min-h-[420px] w-full overflow-hidden bg-[#f4f6f8]">
      <Canvas
        camera={{ position: [4, 3, 5], fov: 35, near: 0.1, far: 100 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
        onPointerMissed={() => onSelectedFaceChange(null)}
        shadows
      >
        <color attach="background" args={["#f4f6f8"]} />
        <ambientLight intensity={0.75} />
        <directionalLight
          castShadow
          intensity={2.4}
          position={[4, 6, 5]}
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight intensity={0.8} position={[-4, 3, -4]} />

        <Suspense fallback={<ViewerFallback />}>
          <Bounds fit clip margin={1.35}>
            <Center>
              <Model
                boxColor={boxColor}
                faceDesigns={faceDesigns}
                onAddLogoRequest={onAddLogoRequest}
                onFaceSelect={onSelectedFaceChange}
                onWallViewRequest={onWallViewRequest}
                rotation={[0, -0.45, 0]}
                scale={modelScale}
                selectedFace={selectedFace}
              />
            </Center>
          </Bounds>
          <ContactShadows
            blur={2.5}
            far={5}
            opacity={0.18}
            position={[0, -1.35, 0]}
            scale={7}
          />
          <Environment preset="studio" />
        </Suspense>

        <OrbitControls
          makeDefault
          enableDamping
          enablePan
          enableRotate
          enableZoom
          maxDistance={12}
          minDistance={2}
        />
        <FaceCameraRig wallViewFace={wallViewFace} />
      </Canvas>
    </div>
  );
}
