import type { Platform } from "@vybesec/types";
import { scrubSensitiveData } from "./scrub";

export interface VybesecDenoConfig {
  key: string;
  platform?: Platform | string;
  environment?: string;
  release?: string;
  ingestUrl?: string;
  debug?: boolean;
}

type CaptureContext = {
  route?: string;
  method?: string;
  statusCode?: number;
  requestBody?: string;
  tags?: Record<string, string>;
};

let config: VybesecDenoConfig | null = null;

export function init(userConfig: VybesecDenoConfig): void {
  config = {
    ingestUrl: "https://vybesec-ingest.hexeldigitalstudio.workers.dev",
    environment: "production",
    ...userConfig
  };
}

export function captureError(error: Error | unknown, context: CaptureContext = {}): void {
  if (!config) {
    console.warn("[Vybesec] captureError called before init()");
    return;
  }

  const err = error instanceof Error ? error : new Error(String(error));
  const requestBody = context.requestBody
    ? scrubSensitiveData(context.requestBody).slice(0, 500)
    : undefined;

  const payload = {
    type: "error",
    message: scrubSensitiveData(err.message),
    stackTrace: scrubSensitiveData(err.stack ?? ""),
    errorType: err.name || err.constructor.name,
    source: "server",
    serverRuntime: "deno",
    serverPlatform: "deno",
    serverRoute: context.route,
    serverMethod: context.method,
    serverStatusCode: context.statusCode,
    requestBody,
    platform: config.platform ?? "other",
    environment: config.environment,
    release: config.release ?? "",
    sdkVersion: SDK_VERSION,
    timestamp: Date.now(),
    tags: context.tags ?? {},
    sessionId: generateSessionId()
  };

  sendToIngest(payload);
}

export function withVybesec(
  handler: (req: Request) => Promise<Response>
): (req: Request) => Promise<Response> {
  return async (req: Request) => {
    try {
      return await handler(req);
    } catch (error) {
      const url = new URL(req.url);
      captureError(error, {
        route: url.pathname,
        method: req.method,
        statusCode: 500
      });
      throw error;
    }
  };
}

function sendToIngest(payload: object): void {
  if (!config) return;
  const url = `${config.ingestUrl}/v1/server-events/${config.key}`;
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify([payload])
  }).catch((err) => {
    if (config?.debug) {
      console.error("[Vybesec] Send failed:", err.message ?? err);
    }
  });
}

function generateSessionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  }
  return `${Date.now()}${Math.random()}`.replace(/\W/g, "").slice(0, 16);
}

const SDK_VERSION = "0.1.0";
