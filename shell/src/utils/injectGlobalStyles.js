/**
 * injectGlobalStyles
 *
 * Injects a single <style> tag with global keyframes / reset rules
 * that the shell needs but that don't belong inside any component's
 * CSS Module.
 *
 * Called once from shell/src/index.js before React mounts.
 * Safe to call multiple times (idempotent via the data-shell-styles guard).
 */
export function injectGlobalStyles() {
  if (document.querySelector('[data-shell-styles]')) return;

  const style = document.createElement('style');
  style.setAttribute('data-shell-styles', '');
  style.textContent = `
    *, *::before, *::after { box-sizing: border-box; }

    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
                   'Helvetica Neue', Arial, sans-serif;
      background: #f8fafc;
      color: #1e293b;
    }

    @keyframes cartBadgePop {
      0%   { transform: scale(0.4); }
      100% { transform: scale(1); }
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}
