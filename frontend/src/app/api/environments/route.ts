import { NextResponse } from "next/server";

// Seed data for environments (mirrors backend seed.py)
const environments = [
  {
    id: 1,
    name: "Production",
    variables: [
      { key: "baseUrl", value: "https://httpbin.org", enabled: true },
      { key: "token", value: "super-secret-token", enabled: true },
    ],
  },
  {
    id: 2,
    name: "Development",
    variables: [
      { key: "baseUrl", value: "http://localhost:8000", enabled: true },
    ],
  },
];

export async function GET() {
  return NextResponse.json(environments);
}
