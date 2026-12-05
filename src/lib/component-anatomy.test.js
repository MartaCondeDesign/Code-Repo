import { describe, expect, it } from "vitest";
import {
  findStoryFile,
  isComponentSource,
  parseComponentAnatomy,
  storybookEmbedUrl,
  storybookStoryId,
} from "./component-anatomy.js";

const SHADCN_BUTTON = `
const buttonVariants = cva("inline-flex", {
  variants: {
    variant: {
      default: "bg-primary",
      destructive: "bg-destructive",
      "outline": "border",
    },
    size: { default: "h-9", sm: "h-8", lg: "h-10", icon: "size-9" },
  },
  defaultVariants: { variant: "default", size: "default" },
});

function Button({ className, variant, size, asChild = false, ...props }) {
  return null;
}
`;

const TS_BUTTON = `
export interface ButtonProps extends React.HTMLAttributes<HTMLButtonElement> {
  /** Visual style */
  variant?: "primary" | "secondary" | 'danger';
  size: 'sm' | 'md';
  disabled?: boolean;
  onClick?: (event: MouseEvent) => void;
}
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ variant = "primary", ...rest }, ref) => null);
`;

describe("anatomía de componentes", () => {
  it("lee las variantes de cva y sus valores por defecto", () => {
    const a = parseComponentAnatomy(SHADCN_BUTTON, "src/components/ui/button.jsx");
    expect(a.name).toBe("Button");
    expect(a.variants).toEqual([
      { name: "variant", options: ["default", "destructive", "outline"], defaultValue: "default" },
      { name: "size", options: ["default", "sm", "lg", "icon"], defaultValue: "default" },
    ]);
    expect(a.props.map((p) => p.name)).toEqual(["className", "asChild"]);
    expect(a.props.find((p) => p.name === "asChild").defaultValue).toBe("false");
  });

  it("convierte uniones de texto de TypeScript en variantes", () => {
    const a = parseComponentAnatomy(TS_BUTTON, "src/Button/Button.tsx");
    expect(a.variants).toEqual([
      { name: "variant", options: ["primary", "secondary", "danger"], defaultValue: "primary" },
      { name: "size", options: ["sm", "md"], defaultValue: undefined },
    ]);
    expect(a.props).toEqual([
      { name: "disabled", type: "boolean", optional: true },
      { name: "onClick", type: "(event: MouseEvent) => void", optional: true },
    ]);
  });

  it("lee props desestructuradas sin tipos (demo)", () => {
    const src = 'export function Button({ children, variant = "primary", onClick }) { return null }';
    const a = parseComponentAnatomy(src, "src/components/Button.jsx");
    expect(a.props.map((p) => [p.name, p.defaultValue])).toEqual([
      ["children", undefined],
      ["variant", "primary"],
      ["onClick", undefined],
    ]);
  });

  it("devuelve null si no hay props ni variantes", () => {
    expect(parseComponentAnatomy("export const x = 1;", "src/x.jsx")).toBeNull();
    expect(parseComponentAnatomy(null, "src/x.jsx")).toBeNull();
  });

  it("no trata stories ni tests como componentes", () => {
    expect(isComponentSource("src/Button.tsx")).toBe(true);
    expect(isComponentSource("src/Button.stories.tsx")).toBe(false);
    expect(isComponentSource("src/Button.test.jsx")).toBe(false);
    expect(isComponentSource("src/utils.ts")).toBe(false);
  });
});

describe("Storybook", () => {
  it("encuentra la story del componente", () => {
    const files = ["src/Button/Button.tsx", "src/Button/Button.stories.tsx", "src/Card/Card.stories.tsx"];
    expect(findStoryFile("src/Button/Button.tsx", files)).toBe("src/Button/Button.stories.tsx");
    expect(findStoryFile("src/Input/Input.tsx", files)).toBeNull();
  });

  it("calcula el id de la primera story como Storybook", () => {
    const story = `export default { title: "Components/Icon Button" };\nexport const WithIcon = {};\nexport const Primary = {};`;
    expect(storybookStoryId(story)).toBe("components-icon-button--with-icon");
    expect(storybookStoryId("export const Primary = {};")).toBeNull();
  });

  it("construye la URL incrustable desde la URL publicada", () => {
    expect(storybookEmbedUrl("https://ds.example.com/?path=/docs/intro", "components-button--primary")).toBe(
      "https://ds.example.com/iframe.html?id=components-button--primary&viewMode=story"
    );
    expect(storybookEmbedUrl("https://x.github.io/ds/storybook/index.html", "a--b")).toBe(
      "https://x.github.io/ds/storybook/iframe.html?id=a--b&viewMode=story"
    );
  });
});
