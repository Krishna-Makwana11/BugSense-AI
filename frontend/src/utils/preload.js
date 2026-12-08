let preloadedAnalyze = false;
let preloadedHistory = false;

/**
 * Preloads AnalyzePage and Monaco Editor chunks on idle or link hover
 * so route transitions feel instantaneous.
 */
export function preloadAnalyzeRoute() {
  if (preloadedAnalyze) return;
  preloadedAnalyze = true;
  import('../pages/AnalyzePage');
  import('../components/CodeEditor');
}

export function preloadHistoryRoute() {
  if (preloadedHistory) return;
  preloadedHistory = true;
  import('../pages/HistoryPage');
}
