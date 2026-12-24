import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

export type QueryStatus = "loading" | "success" | "error";

type QueryState<T> = {
  status: QueryStatus;
  data: T | null;
  error: string | null;
};

const ERROR_MESSAGE = "内容暂时没有顺利抵达，请稍后重新加载。";

/**
 * A small local-content loader with observable loading, empty, and error states.
 *
 * Preview/testing query parameters:
 * - ?state=loading keeps the loading state visible.
 * - ?state=empty resolves to an empty array.
 * - ?state=error shows the error state; retry clears the parameter and reloads.
 */
export function useContentQuery<T>(
  loader: () => T,
  queryKey: string,
  delay = 360,
) {
  const [searchParams, setSearchParams] = useSearchParams();
  const demoState = searchParams.get("state");
  const [attempt, setAttempt] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const [state, setState] = useState<QueryState<T>>({
    status: "loading",
    data: null,
    error: null,
  });

  useEffect(() => {
    let alive = true;
    setState({ status: "loading", data: null, error: null });

    if (demoState === "loading") {
      return () => {
        alive = false;
      };
    }

    if (demoState === "error") {
      const errorTimer = window.setTimeout(
        () => {
          if (!alive) return;
          setState({ status: "error", data: null, error: ERROR_MESSAGE });
        },
        Math.min(delay, 240),
      );
      return () => {
        alive = false;
        window.clearTimeout(errorTimer);
      };
    }

    const timer = window.setTimeout(() => {
      if (!alive) return;
      try {
        const data =
          demoState === "empty" ? ([] as unknown as T) : loaderRef.current();
        setState({ status: "success", data, error: null });
      } catch {
        setState({ status: "error", data: null, error: ERROR_MESSAGE });
      }
    }, delay);

    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [attempt, delay, demoState, queryKey]);

  const retry = useCallback(() => {
    if (demoState) {
      const next = new URLSearchParams(searchParams);
      next.delete("state");
      setSearchParams(next, { replace: true });
      return;
    }
    setAttempt((value) => value + 1);
  }, [demoState, searchParams, setSearchParams]);

  return {
    status: state.status,
    data: state.data,
    error: state.error,
    retry,
  };
}
