import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Utilidades y escalas propias de src/index.css. Sin registrarlas,
// tailwind-merge confunde p. ej. `text-reading` con un color y la elimina
// al combinarla con `text-accent-foreground`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["micro", "caption", "card-title", "field"],
      spacing: ["divider", "section", "block", "field"],
    },
    classGroups: {
      "font-size": ["text-reading"],
    },
  },
});

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
