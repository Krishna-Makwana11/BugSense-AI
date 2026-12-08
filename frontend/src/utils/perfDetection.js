const SOFTWARE_RENDERER_RE =
  /swiftshader|llvmpipe|softpipe|software|basic render driver|mesa/i;

/**
 * Checks WebGL hardware acceleration, CPU core count, and reduced-motion
 * preference to decide whether `perf-lite` mode should be enabled.
 */
export function detectPerfLite() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  let hasHardwareGpu = false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('experimental-webgl');

    if (gl) {
      hasHardwareGpu = true;
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        const renderer = String(
          gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || ''
        );
        if (SOFTWARE_RENDERER_RE.test(renderer)) {
          hasHardwareGpu = false;
        }
      }
    }
  } catch {
    hasHardwareGpu = false;
  }

  const lowCores =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 4;

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return !hasHardwareGpu || lowCores || prefersReducedMotion;
}

/**
 * Applies or removes the `perf-lite` class on <html> and returns the active state.
 */
export function applyPerfLiteClass() {
  const lite = detectPerfLite();
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('perf-lite', lite);
    window.__BUGSENSE_PERF_LITE__ = lite;
  }
  return lite;
}

export function isPerfLite() {
  if (typeof document !== 'undefined') {
    return document.documentElement.classList.contains('perf-lite');
  }
  return false;
}
