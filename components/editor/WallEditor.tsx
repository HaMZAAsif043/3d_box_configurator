"use client";

import { useRef, useState, type PointerEvent } from "react";
import {
  BOX_FACE_LABELS,
  type BoxDesignObject,
  type BoxFaceDesign,
  type BoxFaceName,
} from "@/types/box";

type WallEditorProps = {
  boxColor: string;
  design: BoxFaceDesign;
  face: BoxFaceName;
  onAddLogo: () => void;
  onChange: (design: BoxFaceDesign) => void;
  onClear: () => void;
  onWallView: () => void;
};

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max);
};

const createDesignObjectId = () => {
  return globalThis.crypto?.randomUUID?.() ?? `logo-${Date.now()}`;
};

export function WallEditor({
  boxColor,
  design,
  face,
  onAddLogo,
  onChange,
  onClear,
  onWallView,
}: WallEditorProps) {
  const wallRef = useRef<HTMLDivElement>(null);
  const [draggingObjectId, setDraggingObjectId] = useState<string | null>(null);
  const selectedObject = design.objects.find(
    (object) => object.id === design.selectedObjectId,
  );

  const updateObject = (updatedObject: BoxDesignObject) => {
    onChange({
      ...design,
      objects: design.objects.map((object) =>
        object.id === updatedObject.id ? updatedObject : object,
      ),
      selectedObjectId: updatedObject.id,
    });
  };

  const moveLogo = (event: PointerEvent<HTMLDivElement>) => {
    const draggingObject = design.objects.find(
      (object) => object.id === draggingObjectId,
    );

    if (!draggingObjectId || !wallRef.current || !draggingObject) {
      return;
    }

    const rect = wallRef.current.getBoundingClientRect();
    const x = clamp((event.clientX - rect.left) / rect.width, 0.05, 0.95);
    const y = clamp((event.clientY - rect.top) / rect.height, 0.05, 0.95);

    updateObject({ ...draggingObject, x, y });
  };

  const selectObject = (id: string) => {
    onChange({ ...design, selectedObjectId: id });
  };

  const duplicateSelected = () => {
    if (!selectedObject) {
      return;
    }

    const duplicatedObject = {
      ...selectedObject,
      id: createDesignObjectId(),
      x: clamp(selectedObject.x + 0.06, 0.05, 0.95),
      y: clamp(selectedObject.y + 0.06, 0.05, 0.95),
    };

    onChange({
      ...design,
      objects: [...design.objects, duplicatedObject],
      selectedObjectId: duplicatedObject.id,
    });
  };

  const moveSelectedLayer = (direction: "forward" | "backward") => {
    if (!selectedObject) {
      return;
    }

    const index = design.objects.findIndex(
      (object) => object.id === selectedObject.id,
    );
    const nextIndex = direction === "forward" ? index + 1 : index - 1;

    if (nextIndex < 0 || nextIndex >= design.objects.length) {
      return;
    }

    const nextObjects = [...design.objects];
    const currentObject = nextObjects[index];
    nextObjects[index] = nextObjects[nextIndex];
    nextObjects[nextIndex] = currentObject;

    onChange({ ...design, objects: nextObjects });
  };

  return (
    <div className="mt-5 border-t border-zinc-200 pt-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">Wall editor</h3>
          <p className="mt-1 text-xs text-zinc-500">
            {BOX_FACE_LABELS[face]} face
          </p>
        </div>
        <button
          className="h-8 rounded border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700"
          onClick={onWallView}
          type="button"
        >
          Wall view
        </button>
      </div>

      <div
        className="relative aspect-square overflow-hidden rounded border border-zinc-300 shadow-inner"
        onPointerLeave={() => setDraggingObjectId(null)}
        onPointerMove={moveLogo}
        onPointerUp={() => setDraggingObjectId(null)}
        ref={wallRef}
        style={{ backgroundColor: boxColor }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,.16)_1px,transparent_1px),linear-gradient(rgba(255,255,255,.16)_1px,transparent_1px)] bg-[size:32px_32px]" />
        {design.objects.map((object) => {
          const isSelected = object.id === design.selectedObjectId;

          return (
            <button
              className={
                isSelected
                  ? "absolute touch-none select-none outline outline-2 outline-blue-600"
                  : "absolute touch-none select-none"
              }
              key={object.id}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                selectObject(object.id);
                setDraggingObjectId(object.id);
              }}
              style={{
                left: `${object.x * 100}%`,
                top: `${object.y * 100}%`,
                transform: `translate(-50%, -50%) rotate(${object.rotation}deg)`,
                width: `${object.scale * 100}%`,
              }}
              type="button"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={`${BOX_FACE_LABELS[face]} logo`}
                className="block h-auto w-full drop-shadow"
                draggable={false}
                src={object.src}
              />
            </button>
          );
        })}
        {design.objects.length === 0 ? (
          <button
            className="absolute left-1/2 top-1/2 rounded bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-lg"
            onClick={onAddLogo}
            style={{ transform: "translate(-50%, -50%)" }}
            type="button"
          >
            Add logo
          </button>
        ) : null}
      </div>

      <button
        className="mt-3 flex h-10 w-full items-center justify-center rounded border border-zinc-300 bg-zinc-950 px-3 text-sm font-medium text-white hover:bg-zinc-800"
        onClick={onAddLogo}
        type="button"
      >
        Add logo
      </button>

      <div className="mt-4 space-y-4">
        <label className="block text-sm font-medium text-zinc-700">
          Size
          <input
            className="mt-2 w-full accent-zinc-950"
            disabled={!selectedObject}
            max="0.95"
            min="0.12"
            onChange={(event) =>
              selectedObject
                ? updateObject({
                    ...selectedObject,
                    scale: Number(event.target.value),
                  })
                : undefined
            }
            step="0.01"
            type="range"
            value={selectedObject?.scale ?? 0.45}
          />
        </label>
        <label className="block text-sm font-medium text-zinc-700">
          Rotation
          <input
            className="mt-2 w-full accent-zinc-950"
            disabled={!selectedObject}
            max="180"
            min="-180"
            onChange={(event) =>
              selectedObject
                ? updateObject({
                    ...selectedObject,
                    rotation: Number(event.target.value),
                  })
                : undefined
            }
            step="1"
            type="range"
            value={selectedObject?.rotation ?? 0}
          />
        </label>
      </div>

      <div className="mt-4 border-t border-zinc-200 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <h4 className="text-sm font-semibold">Layers</h4>
          <span className="text-xs text-zinc-500">{design.objects.length}</span>
        </div>
        <div className="space-y-2">
          {design.objects
            .map((object, index) => ({ object, index }))
            .reverse()
            .map(({ object, index }) => (
              <button
                className={
                  object.id === design.selectedObjectId
                    ? "flex h-10 w-full items-center justify-between rounded border border-zinc-950 bg-zinc-950 px-3 text-sm font-medium text-white"
                    : "flex h-10 w-full items-center justify-between rounded border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700"
                }
                key={object.id}
                onClick={() => selectObject(object.id)}
                type="button"
              >
                <span>Logo {index + 1}</span>
                <span className="text-xs opacity-70">#{index + 1}</span>
              </button>
            ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            className="h-9 rounded border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700 disabled:text-zinc-400"
            disabled={!selectedObject}
            onClick={() => moveSelectedLayer("backward")}
            type="button"
          >
            Back
          </button>
          <button
            className="h-9 rounded border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700 disabled:text-zinc-400"
            disabled={!selectedObject}
            onClick={() => moveSelectedLayer("forward")}
            type="button"
          >
            Front
          </button>
          <button
            className="h-9 rounded border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700 disabled:text-zinc-400"
            disabled={!selectedObject}
            onClick={duplicateSelected}
            type="button"
          >
            Copy
          </button>
        </div>
      </div>

      <button
        className="mt-3 h-9 w-full rounded border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700 disabled:text-zinc-400"
        disabled={!selectedObject}
        onClick={onClear}
        type="button"
      >
        Remove selected
      </button>
    </div>
  );
}
