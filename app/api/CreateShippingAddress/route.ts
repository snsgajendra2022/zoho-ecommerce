import { NextRequest, NextResponse } from "next/server";
import http from "http";
import https from "https";
import { getRestApiUrl } from "@/lib/server-config";

function getBackendUrl(): string {
  return getRestApiUrl();
}

function nodeRequest(
  targetUrl: string,
  method = "POST",
  headers: Record<string, string> = {},
  data?: any
): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    try {
      const url = new URL(targetUrl);
      const isHttps = url.protocol === "https:";
      const client = isHttps ? https : http;

      const postData = data ? (typeof data === "string" ? data : JSON.stringify(data)) : undefined;

      const reqHeaders: Record<string, string> = {
        Accept: "application/json",
        ...headers,
      };

      if (postData) {
        reqHeaders["Content-Type"] = "application/json";
        reqHeaders["Content-Length"] = String(Buffer.byteLength(postData));
      }

      const req = client.request(
        url,
        {
          method,
          headers: reqHeaders,
          rejectUnauthorized: false,
          timeout: 45000,
        },
        (res) => {
          let chunks: Buffer[] = [];
          res.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
          res.on("end", () => {
            const raw = Buffer.concat(chunks).toString("utf8");
            let parsed: any;
            try {
              parsed = JSON.parse(raw);
            } catch {
              parsed = raw ? { message: raw } : {};
            }
            resolve({ status: res.statusCode || 200, body: parsed });
          });
        }
      );

      req.on("error", (err) => reject(err));
      req.on("timeout", () => {
        req.destroy();
        reject(new Error("Request timeout"));
      });

      if (postData) {
        req.write(postData);
      }
      req.end();
    } catch (err) {
      reject(err);
    }
  });
}

// Forward only the caller's own token. Never sign anonymous requests with a server account.
async function getAuthHeaders(request: NextRequest): Promise<Record<string, string>> {
  const reqAuth = request.headers.get("authorization");
  return reqAuth ? { Authorization: reqAuth } : {};
}

// POST /CreateShippingAddress or /CreateShippingAddres
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const headers = await getAuthHeaders(request);

    const country = (body.country || "United States").trim();
    const countryGeoId = (body.countryGeoId || (country.toLowerCase().includes("united states") || country.toLowerCase() === "usa" ? "USA" : country.slice(0, 3).toUpperCase())).trim();
    const stateProvince = (body.stateProvince || body.state || "").trim();
    const stateProvinceGeoId = (body.stateProvinceGeoId || stateProvince.slice(0, 2).toUpperCase() || "NY").trim();

    const payload = {
      countryGeoId,
      country,
      phone: (body.phone || "").trim(),
      city: (body.city || "").trim(),
      address2: (body.address2 || body.apartment || "").trim(),
      toName: (body.toName || body.name || "").trim(),
      address1: (body.address1 || body.address || body.adress || "").trim(),
      postalCode: (body.postalCode || body.zipCode || "").trim(),
      name: (body.name || body.toName || "").trim(),
      stateProvinceGeoId,
      stateProvince,
    };

    // Forward to OFBiz backend /CreateShippingAddress
    const targetUrl = `${getBackendUrl()}/CreateShippingAddress`;
    const backendRes = await nodeRequest(targetUrl, "POST", headers, payload);

    return NextResponse.json(backendRes.body, { status: backendRes.status });
  } catch (error: any) {
    console.error("POST /CreateShippingAddress error:", error);
    return NextResponse.json(
      {
        statusCode: 500,
        statusDescription: "Internal Server Error",
        errorMessage: error?.message || "Failed to create shipping address",
      },
      { status: 500 }
    );
  }
}
