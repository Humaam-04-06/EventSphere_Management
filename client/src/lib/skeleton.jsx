/**
 * Shows the page skeleton strictly while real async data is still loading (`!isReady`),
 * removing artificial blocking timers so routes & dashboards render immediately.
 */
export function usePageSkeleton(isReady = true) {
  return !isReady;
}
