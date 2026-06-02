"use client";

import dynamic from "next/dynamic";
import type { BoxViewerProps } from "./BoxViewer";

const BoxViewer = dynamic<BoxViewerProps>(() => import("./BoxViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[420px] items-center justify-center bg-[#f4f6f8] text-sm font-medium text-zinc-500">
      Loading 3D viewer
    </div>
  ),
});

export function BoxViewerLoader(props: BoxViewerProps) {
  return <BoxViewer {...props} />;
}
