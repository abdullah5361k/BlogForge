import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { randomUUID } from "node:crypto";
import type { ImageStorageProvider, StoredImage } from "./storageProvider.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export class CloudinaryStorageProvider implements ImageStorageProvider {
  async store(buffer: Buffer, id: string): Promise<StoredImage> {
    const config = cloudinary.config();
    if (!config.cloud_name || !config.api_key || !config.api_secret) {
      throw new Error(
        "Cloudinary requires CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET",
      );
    }

    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "-");
      const upload = cloudinary.uploader.upload_stream(
        {
          resource_type: "image",
          folder: process.env.CLOUDINARY_IMAGE_FOLDER || "blogforge",
          public_id: `${safeId}-${randomUUID()}`,
          overwrite: false,
        },
        (error, uploaded) => {
          if (error) reject(error);
          else if (!uploaded) reject(new Error("Cloudinary returned no upload result"));
          else resolve(uploaded);
        },
      );
      upload.end(buffer);
    });

    return { url: result.secure_url, publicId: result.public_id };
  }
}
