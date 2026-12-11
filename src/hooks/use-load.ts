import { useCallback, useEffect, useState } from "react";

/** Carrega dados assíncronos e permite recarregar depois de uma alteração. */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: unknown; loading: boolean }>({ loading: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);
  const reload = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    return run().then((data) => setState({ data, loading: false }), (error) => { console.error(error); setState({ error, loading: false }); });
  }, [run]);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}
