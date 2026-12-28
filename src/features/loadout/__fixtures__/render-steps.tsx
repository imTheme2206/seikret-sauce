import { useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";

/**
 * Drives a hook without a DOM: each step runs against the latest render and the
 * server renderer re-renders with the state it set. Returns the final value.
 * Effects do not run, and state set after this returns is not observable.
 */
export const renderSteps = <T,>(
  useHook: () => T,
  steps: ((hook: T) => void)[],
): T => {
  let latest!: T;
  const Probe = () => {
    const [step, setStep] = useState(0);
    latest = useHook();
    if (step < steps.length) {
      steps[step]!(latest);
      setStep(step + 1);
    }
    return null;
  };
  renderToStaticMarkup(<Probe />);
  return latest;
};
