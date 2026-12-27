const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY || "";

export interface ImgBBUploadResult {
  ok: boolean;
  url?: string;
  error?: string;
}

export async function uploadImageToImgBB(file: File): Promise<ImgBBUploadResult> {
  if (!IMGBB_API_KEY) {
    return {
      ok: false,
      error: "ImgBB API key is not configured. Please paste an image URL instead.",
    };
  }

  if (!file.type.startsWith("image/")) {
    return { ok: false, error: "Please select a valid image file." };
  }

  if (file.size > 10 * 1024 * 1024) {
    return { ok: false, error: "Image must be smaller than 10 MB." };
  }

  try {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(IMGBB_API_KEY)}`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = (await response.json()) as {
      success?: boolean;
      data?: { display_url?: string; url?: string };
      error?: { message?: string };
    };

    const hostedUrl = data.data?.display_url || data.data?.url;
    if (!response.ok || !data.success || !hostedUrl) {
      return {
        ok: false,
        error: data.error?.message || "ImgBB upload failed. Please try another image or URL.",
      };
    }

    return { ok: true, url: hostedUrl };
  } catch {
    return {
      ok: false,
      error: "Could not reach ImgBB. Please check your connection or paste an image URL.",
    };
  }
}
