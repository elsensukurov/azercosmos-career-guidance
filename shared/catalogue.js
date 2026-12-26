import existing from "./worksheet-fields.js";
import { course } from "./course/index.js";

const native = Object.values(course).flat().map(unit => [unit.id, unit]);
export default { ...existing, ...Object.fromEntries(native) };
