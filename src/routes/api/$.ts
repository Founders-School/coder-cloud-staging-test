import { createFileRoute } from "@tanstack/react-router";
import { handleApiRequest } from "@/resources/http.server";

/*
  Every REST resource under /api. This file only wires the framework in; the
  HTTP rules are in src/resources/http.server.ts.

  The Start compiler removes `server` from the browser build, and with it the
  import above.
*/
export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      ANY: ({ request }) => handleApiRequest(request),
    },
  },
});
