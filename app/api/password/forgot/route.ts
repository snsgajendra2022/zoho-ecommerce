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

// POST /password/forgot
// Body: { userLoginId: string, email: string }
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const userLoginId = (body?.userLoginId || body?.username || "").trim();
    const email = (body?.email || "").trim();

    if (!userLoginId && !email) {
      return NextResponse.json(
        {
          statusCode: 422,
          statusDescription: "Unprocessable Entity",
          errorMessage: "userLoginId or email is required",
          errorDescription: "Please provide a valid userLoginId or email address",
        },
        { status: 422 }
      );
    }

    const payload = {
      userLoginId: userLoginId || email,
      email: email || (userLoginId.includes("@") ? userLoginId : ""),
    };

    const targetUrl = `${getBackendUrl()}/password/forgot`;
    const backendRes = await nodeRequest(targetUrl, "POST", {}, payload);

    return NextResponse.json(backendRes.body, { status: backendRes.status });
  } catch (error: any) {
    console.error("Forgot password API error:", error);
    return NextResponse.json(
      {
        statusCode: 500,
        statusDescription: "Internal Server Error",
        errorMessage: error?.message || "Failed to process forgot password request",
      },
      { status: 500 }
    );
  }
}
