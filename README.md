# @vybesec/deno

Server-side error monitoring for Deno-based Edge Functions.

## Install

```bash
npm install @vybesec/deno
```

## Init

```ts
import { init, withVybesec } from "@vybesec/deno";

init({
  key: "pk_live_YOUR_KEY",
  platform: "other",
  environment: "production",
});

export default withVybesec(async (req: Request) => {
  // ...
  return new Response("ok");
});
```

## Manual capture

```ts
import { captureError } from "@vybesec/deno";

try {
  // ...
} catch (err) {
  captureError(err, { route: "/webhook", method: "POST", statusCode: 500 });
}
```
