// The site's only source of icons: HugeIcons, free "Stroke Rounded" set (MIT, see THIRD_PARTY_NOTICES.md).
// Names are those of https://hugeicons.com without the "Icon" suffix, e.g. "Calendar03".
// Each icon is written into the page as inline SVG at build time; visitors download no icon library.
// Line weight and size are set in css/components.css (.icon).
import * as library from "@hugeicons/core-free-icons";

const attribute = (key) => key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

export default function icon(name, className = "") {
  const shapes = library[`${name}Icon`];
  if (!shapes) throw new Error(`Unknown icon "${name}"`);   // stop the build rather than publish a gap
  const body = shapes.map(([tag, props]) => {
    // colour and weight come from the <svg>, so CSS controls them; solid details keep their fill and get no outline
    const own = Object.entries(props).filter(([k]) => !["key", "stroke", "strokeWidth"].includes(k));
    if (!props.stroke) own.push(["stroke", "none"]);
    return `<${tag} ${own.map(([k, v]) => `${attribute(k)}="${v}"`).join(" ")}/>`;
  }).join("");
  const classes = ["icon", className].filter(Boolean).join(" ");
  return `<svg class="${classes}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}
