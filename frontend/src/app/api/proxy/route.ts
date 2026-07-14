import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { method, url, headers = [], body_type, body_content } = body;

  const headerMap: Record<string, string> = {};
  for (const h of headers) {
    if (h.enabled) {
      headerMap[h.key] = h.value;
    }
  }

  const startTime = Date.now();

  try {
    const fetchOptions: RequestInit = {
      method,
      headers: headerMap,
    };

    if (body_type === "raw" && body_content) {
      fetchOptions.body = body_content;
    }

    const resp = await fetch(url, fetchOptions);
    const endTime = Date.now();
    const durationMs = endTime - startTime;

    const respText = await resp.text();
    const sizeBytes = new TextEncoder().encode(respText).length;

    let respData: any;
    try {
      respData = JSON.parse(respText);
    } catch {
      respData = respText;
    }

    const respHeaders: Record<string, string> = {};
    resp.headers.forEach((value, key) => {
      respHeaders[key] = value;
    });

    return NextResponse.json({
      status: resp.status,
      time: durationMs,
      size: sizeBytes,
      headers: respHeaders,
      data: respData,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        status: 0,
        time: 0,
        size: 0,
        headers: {},
        data: error.message || "Network Error",
      },
      { status: 500 }
    );
  }
}
