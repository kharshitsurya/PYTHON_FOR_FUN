// Service Worker for synchronous python input() bridge
const pendingInputs = new Map();

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Focus on the stdin read endpoint
  if (url.pathname === "/api-stdin/read") {
    const inputId = url.searchParams.get("id") || "default";

    const responsePromise = new Promise((resolve) => {
      // Store the resolver function mapped to the unique ID of the input request
      pendingInputs.set(inputId, resolve);
    });

    event.respondWith(
      responsePromise.then((value) => {
        return new Response(value, {
          status: 200,
          headers: {
            "Content-Type": "text/plain",
            "Cache-Control": "no-cache",
          },
        });
      })
    );
  }
});

// Handle messages from the React UI thread
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "INPUT_RESPONSE") {
    const inputId = event.data.id || "default";
    const resolver = pendingInputs.get(inputId);

    if (resolver) {
      resolver(event.data.value);
      pendingInputs.delete(inputId);
    }
  }
});
