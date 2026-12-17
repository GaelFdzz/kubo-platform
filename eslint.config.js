export default [
  {
    files: ["src/**/*.js"],
    languageOptions: { ecmaVersion: 2022, sourceType: "module", globals: { window: "readonly", document: "readonly", localStorage: "readonly", location: "readonly", navigator: "readonly", setTimeout: "readonly", clearTimeout: "readonly", setInterval: "readonly", clearInterval: "readonly", requestAnimationFrame: "readonly", cancelAnimationFrame: "readonly", HTMLElement: "readonly", Element: "readonly", URLSearchParams: "readonly", Date: "readonly", FileReader: "readonly", DataTransfer: "readonly", Event: "readonly", CustomEvent: "readonly", IntersectionObserver: "readonly", ResizeObserver: "readonly", MutationObserver: "readonly", getComputedStyle: "readonly", innerWidth: "readonly", innerHeight: "readonly", matchMedia: "readonly", alert: "readonly", confirm: "readonly", URL: "readonly", Blob: "readonly", navigator: "readonly", console: "readonly", CSS: "readonly", KeyboardEvent: "readonly", MouseEvent: "readonly", Node: "readonly", NodeList: "readonly", Intl: "readonly", JSON: "readonly" } },
    rules: { "no-undef": "error", "no-import-assign": "error", "no-unused-vars": ["warn", { args: "none", caughtErrors: "none" }], "no-redeclare": "warn" }
  }
];
