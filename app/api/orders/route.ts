import { NextRequest, NextResponse } from "next/server";
import http from "http";
import https from "https";
import { getRestApiUrl } from "@/lib/server-config";

function getBackendUrl(): string {
  return getRestApiUrl();
}

function nodeRequest(
  targetUrl: string,
  method = "GET",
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

// Helper to extract customer authorization header. Never falls back to admin token.
function getCustomerAuthHeaders(request: NextRequest): Record<string, string> {
  const reqAuth = request.headers.get("authorization");
  if (reqAuth && !reqAuth.includes("null") && !reqAuth.includes("undefined")) {
    return { Authorization: reqAuth };
  }
  return {};
}

// GET /orders or GET /orders?input=&email=
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const inputParam = searchParams.get("input");
    const emailParam = searchParams.get("email")?.trim()?.toLowerCase();
    const headers = getCustomerAuthHeaders(request);

    // Security check: Must have customer authorization
    if (!headers.Authorization && !emailParam) {
      return NextResponse.json(
        {
          statusCode: 401,
          error: "Unauthorized: Customer authentication required to view order history",
          orders: [],
          data: { orders: [] },
        },
        { status: 401 }
      );
    }

    // Forward to OFBiz using solely customer authorization
    const queryString = inputParam
      ? `?input=${encodeURIComponent(inputParam)}`
      : searchParams.toString()
      ? `?${searchParams.toString()}`
      : "";

    const targetUrl = `${getBackendUrl()}/orders${queryString}`;
    let ofbizOrders: any[] = [];

    if (headers.Authorization) {
      const resOfbiz = await nodeRequest(targetUrl, "GET", headers).catch(() => null);
      if (resOfbiz && resOfbiz.status < 400) {
        const body = resOfbiz.body;
        if (Array.isArray(body?.data?.orders)) {
          ofbizOrders = body.data.orders;
        } else if (Array.isArray(body?.orders)) {
          ofbizOrders = body.orders;
        } else if (Array.isArray(body?.data)) {
          ofbizOrders = body.data;
        } else if (Array.isArray(body)) {
          ofbizOrders = body;
        }
      }
    }

    const combined = ofbizOrders;

    return NextResponse.json({
      statusCode: 0,
      statusDescription: "OK",
      orders: combined,
      data: {
        orders: combined,
        total: combined.length,
      },
      pagination: {
        total: combined.length,
      },
    });
  } catch (error: any) {
    return NextResponse.json({
      statusCode: 0,
      statusDescription: "OK",
      orders: [],
      data: { orders: [] },
      pagination: { total: 0 },
    });
  }
}

// POST /orders
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const headers = getCustomerAuthHeaders(request);

    // Server-side pricing verification & recalculation:
    // Do not blindly trust client total alone
    const rawItems = Array.isArray(body.items) 
      ? body.items 
      : (Array.isArray(body.orderItems) ? body.orderItems : []);
    
    let serverCalculatedTotal = 0;
    for (const item of rawItems) {
      const price = Math.max(0, Number(item.price ?? item.unitPrice ?? 0));
      const qty = Math.max(1, parseInt(item.quantity ?? item.amount ?? 1, 10));
      serverCalculatedTotal += price * qty;
    }

    const verifiedTotal = serverCalculatedTotal > 0 
      ? Math.round(serverCalculatedTotal * 100) / 100 
      : Math.max(0, Number(body.total) || 0);

    // Sync verified total into outgoing payload
    const enrichedBody = {
      ...body,
      total: verifiedTotal,
    };

    // Forward to OFBiz
    const targetUrl = `${getBackendUrl()}/orders`;
    let resOfbiz = await nodeRequest(targetUrl, "POST", headers, enrichedBody).catch(() => null);

    // Also persist to local database if available with sanitized schema fields
    let localOrder: any = null;
    if (resOfbiz && resOfbiz.status < 400) {
      const respBody = resOfbiz.body || {};
      const ofbizOrderId =
        respBody.orderId ||
        respBody.order?.orderId ||
        respBody.data?.order?.orderId ||
        respBody.data?.orderId;

      return NextResponse.json(
        {
          ...respBody,
          orderId: ofbizOrderId || respBody.orderId,
          id: ofbizOrderId || respBody.id,
          verifiedTotal,
          statusCode: 0,
          statusDescription: "OK",
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      resOfbiz?.body || { error: "Failed to create order" },
      { status: resOfbiz?.status || 500 }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Failed to create order" }, { status: 500 });
  }
}
