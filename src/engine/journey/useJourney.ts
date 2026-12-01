import { useCallback, useMemo, useState } from 'react'
import type { FlagState, JourneyConfig, JourneyStep } from './types'

export function resolveSteps(config: JourneyConfig, flags: FlagState): JourneyStep[] {
  return config.steps.filter((s) => !s.requires || flags[s.requires])
}

/** State mesin perjalanan: indeks langkah, flag percabangan, navigasi, dan reset. */
export function useJourney(config: JourneyConfig) {
  const [flags, setFlags] = useState<FlagState>({})
  const [index, setIndex] = useState(0)
  const steps = useMemo(() => resolveSteps(config, flags), [config, flags])
  const safeIndex = Math.min(index, steps.length - 1)
  const step = steps[safeIndex]
  const next = useCallback(() => setIndex((i) => Math.min(i + 1, steps.length - 1)), [steps.length])
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), [])
  const goTo = useCallback((i: number) => setIndex(i), [])
  const reset = useCallback(() => { setIndex(0); setFlags({}) }, [])
  const setFlag = useCallback((k: string, v: boolean) => setFlags((f) => ({ ...f, [k]: v })), [])
  return { steps, step, index: safeIndex, flags, setFlag, next, prev, goTo, reset, isFirst: safeIndex === 0, isLast: safeIndex === steps.length - 1, progress: steps.length > 1 ? safeIndex / (steps.length - 1) : 1 }
}
