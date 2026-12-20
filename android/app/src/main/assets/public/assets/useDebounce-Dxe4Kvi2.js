import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { m as require_react } from "./vendor-charts-BxCR4jOT.js";
// src/hooks/useDebounce.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function useDebounce(value, delayMs = 300) {
	const [debounced, setDebounced] = import_react.useState(value);
	import_react.useEffect(() => {
		const timer = setTimeout(() => setDebounced(value), delayMs);
		return () => clearTimeout(timer);
	}, [value, delayMs]);
	return debounced;
}
export { useDebounce as t };
