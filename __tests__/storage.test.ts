import { uploadPhoto } from "@/lib/storage";

const mockUpload = jest.fn();
const mockGetPublicUrl = jest.fn();

jest.mock("@/lib/supabase-admin", () => ({
  supabaseAdmin: {
    storage: {
      from: () => ({
        upload: mockUpload,
        getPublicUrl: mockGetPublicUrl,
      }),
    },
  },
}));

const ONE_MB = 1024 * 1024;
const makeBuffer = (sizeBytes: number) => Buffer.alloc(sizeBytes, 0xab);

beforeEach(() => {
  jest.clearAllMocks();
});

describe("uploadPhoto", () => {
  it("rejects unsupported MIME type", async () => {
    const result = await uploadPhoto(makeBuffer(100), "image/gif");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(415);
    expect(mockUpload).not.toHaveBeenCalled();
  });

  it("rejects files larger than 8 MB", async () => {
    const result = await uploadPhoto(makeBuffer(9 * ONE_MB), "image/jpeg");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(413);
    expect(mockUpload).not.toHaveBeenCalled();
  });

  it("returns public URL on successful upload", async () => {
    mockUpload.mockResolvedValue({ error: null });
    mockGetPublicUrl.mockReturnValue({
      data: { publicUrl: "https://supabase.co/storage/v1/object/public/listing-photos/listings/abc.jpg" },
    });

    const result = await uploadPhoto(makeBuffer(ONE_MB), "image/jpeg");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.url).toMatch(/^https:\/\//);
    }
    expect(mockUpload).toHaveBeenCalledTimes(1);
  });

  it("returns 500 when Supabase upload returns an error", async () => {
    mockUpload.mockResolvedValue({ error: { message: "Bucket not found" } });

    const result = await uploadPhoto(makeBuffer(ONE_MB), "image/png");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(500);
  });

  it("accepts webp files", async () => {
    mockUpload.mockResolvedValue({ error: null });
    mockGetPublicUrl.mockReturnValue({
      data: { publicUrl: "https://supabase.co/storage/v1/object/public/listing-photos/listings/abc.webp" },
    });

    const result = await uploadPhoto(makeBuffer(ONE_MB), "image/webp");
    expect(result.ok).toBe(true);
  });
});
