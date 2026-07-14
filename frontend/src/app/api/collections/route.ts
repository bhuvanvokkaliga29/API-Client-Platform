import { NextRequest, NextResponse } from "next/server";

// Seed data for collections (mirrors backend seed.py)
const collections = [
  {
    id: 1,
    name: "JSON Placeholder API",
    parent_id: null,
    children: [],
    requests: [
      {
        id: 1,
        collection_id: 1,
        name: "Get Todos",
        method: "GET",
        url: "https://jsonplaceholder.typicode.com/todos",
        headers: [],
        query_params: [],
        body_type: "none",
        body_content: null,
        auth: { type: "none" },
      },
    ],
  },
  {
    id: 2,
    name: "HttpBin API",
    parent_id: null,
    children: [],
    requests: [
      {
        id: 2,
        collection_id: 2,
        name: "Post Data",
        method: "POST",
        url: "{{baseUrl}}/post",
        headers: [
          { key: "Content-Type", value: "application/json", enabled: true },
        ],
        query_params: [],
        body_type: "raw",
        body_content: '{\n  "hello": "world"\n}',
        auth: { type: "none" },
      },
    ],
  },
];

export async function GET() {
  return NextResponse.json(collections);
}
