import { useEffect, useRef, useState } from "react";
import { detectDestinationCurrency } from "../services/locationService";

const DEBOUNCE_MS = 600;

/*
  useDestinationCurrency(destination)
  --------------------------------------
  Watches a destination string and returns which currency the wizard's
  Budget step should use. Debounced so we don't fire a request on every
  keystroke — only once the user has paused typing for DEBOUNCE_MS.

  Same race-condition idea as useTripPlanner: if the user keeps editing
  the destination while a detection request is still in flight, an
  OLDER request's result must never overwrite state after a NEWER
  request has started. `latestDestinationRef` tracks which destination
  is currently "the one that matters" so a stale result gets ignored.
*/
export function useDestinationCurrency(destination) {
  const [currency, setCurrency] = useState("USD");
  const [isDetecting, setIsDetecting] = useState(false);
  const latestDestinationRef = useRef(destination);

  useEffect(() => {
    latestDestinationRef.current = destination;

    const trimmed = destination.trim();
    if (!trimmed) {
      // No destination entered (yet, or after the wizard was reset) —
      // fall back to the neutral default instead of carrying over a
      // previously detected currency from an earlier session.
      setCurrency("USD");
      setIsDetecting(false);
      return;
    }

    setIsDetecting(true);

    const timeoutId = setTimeout(async () => {
      const result = await detectDestinationCurrency(trimmed);

      // Only apply this result if the destination hasn't changed again
      // since this particular request started.
      if (latestDestinationRef.current.trim() === trimmed) {
        setCurrency(result);
        setIsDetecting(false);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timeoutId);
  }, [destination]);

  return { currency, isDetecting };
}
