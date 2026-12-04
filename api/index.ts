import app from "../backend/src/app.ts";

export default function handler(
  request: Parameters<typeof app>[0],
  response: Parameters<typeof app>[1],
) {
  const route = request.query.path;
  if (typeof route === "string") {
    request.url = route;
  }

  return app(request, response);
}