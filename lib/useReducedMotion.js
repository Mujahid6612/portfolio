import { useEffect, useState } from "react";
import { useReducedMotion as usePreference } from "framer-motion";

/**
 * True when the visitor prefers reduced motion. Starts as false on the first
 * render, so the page matches the HTML that was made on the server.
 */
export function useReducedMotion() {
  const preference = usePreference();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && Boolean(preference);
}
