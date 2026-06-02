export const BOX_FACE_NAMES = [
  "front",
  "right",
  "left",
  "top",
  "back",
  "bottom",
] as const;

export type BoxFaceName = (typeof BOX_FACE_NAMES)[number];

export type BoxDesignObject = {
  id: string;
  type: "image";
  src: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
};

export type BoxFaceDesign = {
  objects: BoxDesignObject[];
  selectedObjectId: string | null;
};

export type BoxFaceDesigns = Record<BoxFaceName, BoxFaceDesign>;

export const BOX_FACE_LABELS: Record<BoxFaceName, string> = {
  front: "Front",
  right: "Right",
  left: "Left",
  top: "Top",
  back: "Back",
  bottom: "Bottom",
};

export const BOX_DEFAULT_COLOR = "#d39a5f";

const DEFAULT_FACE_DESIGN: BoxFaceDesign = {
  objects: [],
  selectedObjectId: null,
};

export const BOX_FACE_DEFAULT_DESIGNS: BoxFaceDesigns = {
  front: { ...DEFAULT_FACE_DESIGN },
  right: { ...DEFAULT_FACE_DESIGN },
  left: { ...DEFAULT_FACE_DESIGN },
  top: { ...DEFAULT_FACE_DESIGN },
  back: { ...DEFAULT_FACE_DESIGN },
  bottom: { ...DEFAULT_FACE_DESIGN },
};

export const BOX_COLOR_SWATCHES = [
  "#d39a5f",
  "#f6e86f",
  "#ef4be7",
  "#7047f4",
  "#ffad96",
  "#85d7ff",
  "#f97316",
  "#22c55e",
  "#111827",
] as const;
