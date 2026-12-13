import { registerRootComponent } from "expo";
import App from "./src/App";

registerRootComponent(App);

// Cache painting images in the browser (Cache API) so the quiz works offline.
// sw.js lives in public/ and is copied to the web build root by expo export.
if (typeof window !== "undefined" && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
