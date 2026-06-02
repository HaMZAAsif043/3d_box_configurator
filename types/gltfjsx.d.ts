declare module "*.jsx" {
  import type { ThreeElements } from "@react-three/fiber";
  import type { ComponentType } from "react";
  import type { BoxFaceDesigns, BoxFaceName } from "@/types/box";

  type GltfModelProps = ThreeElements["group"] & {
    boxColor?: string;
    faceDesigns?: BoxFaceDesigns;
    onAddLogoRequest?: (face: BoxFaceName) => void;
    selectedFace?: BoxFaceName | null;
    onFaceSelect?: (face: BoxFaceName) => void;
    onWallViewRequest?: (face: BoxFaceName) => void;
  };

  export const Model: ComponentType<GltfModelProps>;
}
