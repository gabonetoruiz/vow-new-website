// Case study pages are only generated while _data/proof.json has "caseStudies": true.
import { readFileSync } from "node:fs";
const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url)));
export default () => (read("./proof.json").caseStudies ? read("./caseStudies.json") : []);
