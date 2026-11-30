import { liteAdaptor } from "mathjax-full/js/adaptors/liteAdaptor.js";
import { RegisterHTMLHandler } from "mathjax-full/js/handlers/html.js";
import { TeX } from "mathjax-full/js/input/tex.js";
import "mathjax-full/js/input/tex/ams/AmsConfiguration.js";
import { mathjax } from "mathjax-full/js/mathjax.js";
import { SVG } from "mathjax-full/js/output/svg.js";

export interface MathSvg {
  readonly xml: string;
  readonly width: number;
  readonly height: number;
}

const EX_RATIO = 0.5;

let render: ((latex: string) => string) | null = null;

function renderer(): (latex: string) => string {
  if (render) return render;
  const adaptor = liteAdaptor();
  RegisterHTMLHandler(adaptor);
  const doc = mathjax.document("", {
    InputJax: new TeX({ packages: ["base", "ams"] }),
    OutputJax: new SVG({ fontCache: "none" }),
  });
  render = (latex) => adaptor.innerHTML(doc.convert(latex, { display: false }));
  return render;
}

export function mathSvg(latex: string, fontSize: number, color: string): MathSvg | null {
  try {
    const xml = renderer()(latex);
    const width = /\swidth="([\d.]+)ex"/.exec(xml)?.[1];
    const height = /\sheight="([\d.]+)ex"/.exec(xml)?.[1];
    if (!width || !height || xml.includes('data-mml-node="merror"')) return null;
    const ex = fontSize * EX_RATIO;
    return {
      xml: xml.replace(/currentColor/g, color),
      width: Number(width) * ex,
      height: Number(height) * ex,
    };
  } catch {
    return null;
  }
}
