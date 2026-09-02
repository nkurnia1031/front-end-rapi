/**
 * Run independent async tasks one at a time while preserving all-settled
 * semantics. This keeps shared-hosting request bursts bounded without
 * changing how partial failures are reported to the caller.
 */
type AsyncTask = () => Promise<unknown>

type SettledResults<T extends readonly AsyncTask[]> = {
  [K in keyof T]: T[K] extends () => Promise<infer Value> ? PromiseSettledResult<Value> : never
}

export async function settleSequential<T extends readonly AsyncTask[]>(
  tasks: T,
): Promise<SettledResults<T>> {
  const results: PromiseSettledResult<unknown>[] = []

  for (const task of tasks) {
    try {
      results.push({ status: "fulfilled", value: await task() })
    } catch (reason) {
      results.push({ status: "rejected", reason })
    }
  }

  return results as SettledResults<T>
}
