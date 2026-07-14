import { NextRequest, NextResponse } from "next/server";

let nextId = 100;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const savedRequest = {
    id: nextId++,
    ...body,
  };
  return NextResponse.json(savedRequest, { status: 201 });
}
