// Sets the `dark`/`light` class on <html> before React hydrates.
// Default is dark mode, per QueueLess design spec; user choice persists in localStorage.
export function ThemeScript() {
  const code = `
    (function () {
      try {
        var stored = localStorage.getItem('ql_theme');
        var theme = stored === 'light' ? 'light' : 'dark';
        var root = document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(theme);
      } catch (e) {
        document.documentElement.classList.add('dark');
      }
    })();
  `;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
