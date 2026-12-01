import { render, screen } from "@testing-library/react-native";

import { serializeContent, type ContentDoc } from "@/domain/card/content";
import "@/shared/i18n";

import { ContentText } from "../ContentText";
import { mathSvg } from "../mathSvg";

const withMath = (latex: string): ContentDoc => ({
  type: "doc",
  v: 1,
  content: [
    {
      type: "paragraph",
      content: [
        { type: "text", text: "Energia: " },
        { type: "math", attrs: { latex } },
      ],
    },
  ],
});

describe("fórmulas", () => {
  it("gera SVG com tamanho e na cor pedida", () => {
    const out = mathSvg("E=mc^2", 16, "red");
    expect(out?.xml.startsWith("<svg")).toBe(true);
    expect(out?.xml).not.toContain("currentColor");
    expect(out?.width).toBeGreaterThan(16);
    expect(out?.height).toBeGreaterThan(0);
  });

  it("LaTeX inválido devolve nulo", () => {
    expect(mathSvg("\\frac{1}{", 16, "red")).toBeNull();
  });

  it("o card desenha a fórmula com o LaTeX como rótulo acessível", async () => {
    await render(<ContentText doc={serializeContent(withMath("E=mc^2"))} fallback="x" />);
    expect(screen.getByLabelText("E=mc^2")).toBeTruthy();
    expect(screen.getByText("Energia: ")).toBeTruthy();
  });

  it("fórmula inválida aparece como texto", async () => {
    await render(<ContentText doc={serializeContent(withMath("\\frac{1}{"))} fallback="x" />);
    expect(screen.getByText("\\frac{1}{")).toBeTruthy();
  });
});
