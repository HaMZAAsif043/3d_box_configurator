"use client";

import { useRef, useState } from "react";
import { BoxViewerLoader } from "@/components/canvas3d/BoxViewerLoader";
import { WallEditor } from "@/components/editor/WallEditor";
import {
  BOX_COLOR_SWATCHES,
  BOX_DEFAULT_COLOR,
  BOX_FACE_DEFAULT_DESIGNS,
  BOX_FACE_LABELS,
  BOX_FACE_NAMES,
  type BoxDesignObject,
  type BoxFaceDesign,
  type BoxFaceName,
} from "@/types/box";

const createDesignObjectId = () => {
  return globalThis.crypto?.randomUUID?.() ?? `logo-${Date.now()}`;
};

export function EditorShell() {
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetFaceRef = useRef<BoxFaceName | null>(null);
  const [selectedFace, setSelectedFace] = useState<BoxFaceName | null>("front");
  const [boxColor, setBoxColor] = useState(BOX_DEFAULT_COLOR);
  const [faceDesigns, setFaceDesigns] = useState(BOX_FACE_DEFAULT_DESIGNS);
  const [modelScale, setModelScale] = useState(1);
  const [wallViewFace, setWallViewFace] = useState<BoxFaceName | null>(null);

  const selectedFaceDesign = selectedFace ? faceDesigns[selectedFace] : null;
  const selectedObject = selectedFaceDesign?.objects.find(
    (object) => object.id === selectedFaceDesign.selectedObjectId,
  );

  const uploadSelectedFaceImage = (file: File | null) => {
    const targetFace = uploadTargetFaceRef.current ?? selectedFace;

    if (!file || !targetFace) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        return;
      }

      const id = createDesignObjectId();
      const nextObject: BoxDesignObject = {
        id,
        rotation: 0,
        scale: 0.45,
        src: reader.result,
        type: "image",
        x: 0.5,
        y: 0.5,
      };

      setFaceDesigns((currentDesigns) => ({
        ...currentDesigns,
        [targetFace]: {
          ...currentDesigns[targetFace],
          objects: [...currentDesigns[targetFace].objects, nextObject],
          selectedObjectId: id,
        },
      }));

      setSelectedFace(targetFace);
      uploadTargetFaceRef.current = null;
    };

    reader.readAsDataURL(file);
  };

  const removeSelectedObject = () => {
    if (!selectedFace) {
      return;
    }

    setFaceDesigns((currentDesigns) => ({
      ...currentDesigns,
      [selectedFace]: {
        ...currentDesigns[selectedFace],
        objects: currentDesigns[selectedFace].objects.filter(
          (object) => object.id !== currentDesigns[selectedFace].selectedObjectId,
        ),
        selectedObjectId:
          currentDesigns[selectedFace].objects
            .filter(
              (object) =>
                object.id !== currentDesigns[selectedFace].selectedObjectId,
            )
            .at(-1)?.id ?? null,
      },
    }));
  };

  const updateFaceDesign = (face: BoxFaceName, design: BoxFaceDesign) => {
    setFaceDesigns((currentDesigns) => ({
      ...currentDesigns,
      [face]: design,
    }));
  };

  const requestLogoUpload = (face: BoxFaceName) => {
    uploadTargetFaceRef.current = face;
    setSelectedFace(face);
    uploadInputRef.current?.click();
  };

  const enterWallView = (face: BoxFaceName) => {
    setSelectedFace(face);
    setWallViewFace(face);
  };

  return (
    <main className="flex min-h-screen flex-col bg-zinc-100 text-zinc-950">
      <header className="flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white px-4 py-3 sm:px-6">
        <div>
          <h1 className="text-base font-semibold">BlenSpark Box Configurator</h1>
          <p className="text-xs text-zinc-500">Outside mailer box preview</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500">
          <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-1">
            Six-face test model
          </span>
          <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-1">
            MVP viewer
          </span>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)_280px]">
        <aside className="order-2 border-t border-zinc-200 bg-white lg:order-1 lg:border-r lg:border-t-0">
          <div className="border-b border-zinc-200 px-4 py-3">
            <h2 className="text-sm font-semibold">Faces</h2>
          </div>
          <div className="grid grid-cols-2 gap-2 p-4 lg:grid-cols-1">
            {BOX_FACE_NAMES.map((face) => {
              const isSelected = selectedFace === face;

              return (
                <button
                  className={
                    isSelected
                      ? "h-10 rounded border border-zinc-950 bg-zinc-950 px-3 text-left text-sm font-medium text-white"
                      : "h-10 rounded border border-zinc-200 bg-zinc-50 px-3 text-left text-sm font-medium text-zinc-700 hover:border-zinc-400 hover:bg-white"
                  }
                  key={face}
                  onClick={() => {
                    setSelectedFace(face);
                    setWallViewFace(null);
                  }}
                  type="button"
                >
                  {BOX_FACE_LABELS[face]}
                </button>
              );
            })}
          </div>
        </aside>

        <section className="order-1 flex min-h-[520px] flex-col lg:order-2 lg:min-h-0">
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4">
            <div className="text-sm font-semibold">3D Viewer</div>
            <div className="text-xs font-medium text-zinc-500">
              {selectedFace ? BOX_FACE_LABELS[selectedFace] : "No face"}
            </div>
          </div>
          <div className="min-h-0 flex-1">
            <BoxViewerLoader
              boxColor={boxColor}
              faceDesigns={faceDesigns}
              modelScale={modelScale}
              onAddLogoRequest={requestLogoUpload}
              onSelectedFaceChange={setSelectedFace}
              onWallViewRequest={enterWallView}
              selectedFace={selectedFace}
              wallViewFace={wallViewFace}
            />
          </div>
        </section>

        <aside className="order-3 border-t border-zinc-200 bg-white lg:border-l lg:border-t-0">
          <div className="border-b border-zinc-200 px-4 py-3">
            <h2 className="text-sm font-semibold">Layers</h2>
          </div>
          <div className="border-b border-zinc-200 p-4">
            <div className="rounded border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-600">
              {selectedFace ? `${BOX_FACE_LABELS[selectedFace]} face` : "Box exterior"}
            </div>
            {selectedObject ? (
              <div className="mt-2 rounded border border-zinc-200 bg-white p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt="Selected face upload"
                  className="h-20 w-full object-contain"
                  src={selectedObject.src}
                />
              </div>
            ) : null}
          </div>
          <div className="px-4 py-3">
            <h2 className="text-sm font-semibold">Properties</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Model</dt>
                <dd className="font-medium">Test GLB</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Faces</dt>
                <dd className="font-medium">6</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Selected</dt>
                <dd className="font-medium">
                  {selectedFace ? BOX_FACE_LABELS[selectedFace] : "None"}
                </dd>
              </div>
            </dl>

            <input
              accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
              className="sr-only"
              disabled={!selectedFace}
              onChange={(event) => {
                uploadSelectedFaceImage(event.target.files?.[0] ?? null);
                event.target.value = "";
              }}
              ref={uploadInputRef}
              type="file"
            />

            {selectedFace && selectedFaceDesign ? (
              <WallEditor
                boxColor={boxColor}
                design={selectedFaceDesign}
                face={selectedFace}
                onAddLogo={() => requestLogoUpload(selectedFace)}
                onChange={(design) => updateFaceDesign(selectedFace, design)}
                onClear={removeSelectedObject}
                onWallView={() => enterWallView(selectedFace)}
              />
            ) : null}

            <div className="mt-5 border-t border-zinc-200 pt-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold">Box color</h3>
                <input
                  aria-label="Box color"
                  className="h-8 w-10 cursor-pointer rounded border border-zinc-200 bg-white p-1"
                  onChange={(event) => setBoxColor(event.target.value)}
                  type="color"
                  value={boxColor}
                />
              </div>
              <div className="grid grid-cols-4 gap-2">
                {BOX_COLOR_SWATCHES.map((color) => (
                  <button
                    aria-label={`Set color ${color}`}
                    className={
                      boxColor === color
                        ? "h-8 rounded border-2 border-zinc-950"
                        : "h-8 rounded border border-zinc-200"
                    }
                    key={color}
                    onClick={() => setBoxColor(color)}
                    style={{ backgroundColor: color }}
                    type="button"
                  />
                ))}
              </div>
            </div>

            <div className="mt-5 border-t border-zinc-200 pt-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold">Size</h3>
                <span className="text-sm font-medium text-zinc-600">
                  {Math.round(modelScale * 100)}%
                </span>
              </div>
              <input
                aria-label="Box size"
                className="w-full accent-zinc-950"
                max="1.35"
                min="0.7"
                onChange={(event) => setModelScale(Number(event.target.value))}
                step="0.05"
                type="range"
                value={modelScale}
              />
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
