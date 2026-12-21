export interface Env {
  CIADESK_ENV?: string;
  CIADESK_ID_SERVER?: string;
  CIADESK_RELAY_SERVER?: string;
  CIADESK_PUBLIC_KEY?: string;
  CIADESK_WISPBYTE_STATUS?: string;
}

const jsonHeaders = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "public, max-age=60, s-maxage=60",
  "x-content-type-options": "nosniff",
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: jsonHeaders,
  });
}

function cleanHost(value: string | undefined): string | null {
  const host = value?.trim();
  if (!host || host.includes("CHANGE_ME") || host.includes("example.com")) return null;
  return host;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return json({ error: "method_not_allowed" }, 405);
    }

    if (url.pathname === "/" || url.pathname === "/healthz") {
      return json({
        service: "CiaDesk Control Plane",
        status: "ok",
        environment: env.CIADESK_ENV ?? "production",
        data_plane: "peer-to-peer-first",
        wispbyte: env.CIADESK_WISPBYTE_STATUS ?? "unverified",
      });
    }

    if (url.pathname === "/v1/servers") {
      const idServer = cleanHost(env.CIADESK_ID_SERVER);
      const relayServer = cleanHost(env.CIADESK_RELAY_SERVER);
      const publicKey = env.CIADESK_PUBLIC_KEY?.trim() || null;
      const configured = Boolean(idServer && relayServer && publicKey);

      return json({
        product: "CiaDesk",
        schema_version: 1,
        mode: configured ? "self_hosted" : "not_configured",
        connection_policy: "direct_first",
        id_server: idServer,
        relay_server: relayServer,
        public_key: publicKey,
        relay_policy: "fallback_only",
        hosting: {
          provider: "Wispbyte",
          status: env.CIADESK_WISPBYTE_STATUS ?? "unverified",
        },
        notice: configured
          ? "Use the supplied public key to verify the server."
          : "No production server is configured yet. Do not use placeholder endpoints.",
      });
    }

    return json({ error: "not_found" }, 404);
  },
};
