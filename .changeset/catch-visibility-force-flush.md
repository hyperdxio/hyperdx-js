---
'@hyperdx/otel-web': patch
---

fix: catch `forceFlush()` rejection in the `visibilitychange` listener so an export timeout while the page is hidden no longer surfaces as an unhandled `Error: Timeout`
