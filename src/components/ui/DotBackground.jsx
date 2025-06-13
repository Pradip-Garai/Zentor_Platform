import { cn } from "@/lib/utils";
import React from "react";

export function DotBackground({ className }) {
  return (
    <div className={cn("fixed inset-0 z-[-1] w-full bg-transparent", className)}>
      <div
        className={cn(
          "absolute inset-0 w-full h-full",
          "[background-size:20px_20px]",
          "[background-image:radial-gradient(#d4d4d4_1px,transparent_1px)]",
          "dark:[background-image:radial-gradient(#404040_1px,transparent_1px)]"
        )} />
      <div
        className="pointer-events-none absolute inset-0 w-full h-full bg-white/50 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] dark:bg-black/50"></div>
    </div>
  );
}
