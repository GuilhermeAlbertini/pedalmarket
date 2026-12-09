import { POST } from "@/app/api/upload/route";
import { NextRequest } from "next/server";

jest.mock("@/lib/storage", () => ({
  uploadPhoto: jest.fn(),
}));

jest.mock("@/lib/rate-limit", () => ({
  checkLimit: jest.fn().mockResolvedValue(true),
}));

jest.mock("@upstash/ratelimit", () => ({
  Ratelimit: jest.fn().mockImplementation(() => ({})),
}));

jest.mock("@upstash/redis", () => ({
  Redis: jest.fn().mockImplementation(() => ({})),
}));

import { uploadPhoto } from "@/lib/storage";
import { checkLimit } from "@/lib/rate-limit";

const mockUploadPhoto = uploadPhoto as jest.MockedFunction<typeof uploadPhoto>;
const mockCheckLimit = checkLimit as jest.MockedFunction<typeof checkLimit>;

function makeRequest(formData?: FormData, headers?: Record<string, string>): NextRequest {
  const url = "http://localhost/api/upload";
  if (!formData) {
    return new NextRequest(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify({}),
    });
  }
  return new NextRequest(url, {
    method: "POST",
    body: formData,
  });
}

function makeFileFormData(mimeType = "image/jpeg", sizeBytes = 1024): FormData {
  const fd = new FormData();
  const blob = new Blob([new Uint8Array(sizeBytes)], { type: mimeType });
  fd.append("file", blob, "photo.jpg");
  return fd;
}

beforeEach(() => {
  jest.clearAllMocks();
  mockCheckLimit.mockResolvedValue(true);
});

describe("POST /api/upload", () => {
  it("returns 429 when rate limited", async () => {
    mockCheckLimit.mockResolvedValue(false);
    const req = makeRequest(makeFileFormData());
    const res = await POST(req);
    expect(res.status).toBe(429);
  });

  it("returns 400 when body is not multipart/form-data", async () => {
    const req = makeRequest();
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 422 when no file field in form", async () => {
    const fd = new FormData();
    fd.append("other", "value");
    const req = makeRequest(fd);
    const res = await POST(req);
    expect(res.status).toBe(422);
  });

  it("returns { url } on successful upload", async () => {
    mockUploadPhoto.mockResolvedValue({
      ok: true,
      url: "https://supabase.co/storage/v1/object/public/listing-photos/listings/abc.jpg",
    });
    const req = makeRequest(makeFileFormData());
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json() as { url?: string };
    expect(body.url).toMatch(/^https:\/\//);
  });

  it("forwards error status from uploadPhoto", async () => {
    mockUploadPhoto.mockResolvedValue({
      ok: false,
      error: "Arquivo muito grande. Máximo 8 MB.",
      status: 413,
    });
    const req = makeRequest(makeFileFormData());
    const res = await POST(req);
    expect(res.status).toBe(413);
  });
});
