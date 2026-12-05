import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// `text-reading` es una utilidad propia de tamaño (index.css). Sin esto,
// tailwind-merge la confunde con un color y la elimina al combinarla con
// clases como `text-accent-foreground`, cambiando el tamaño del texto.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": ["text-reading"],
    },
  },
});

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
