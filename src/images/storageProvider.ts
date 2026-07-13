export interface StoredImage {
  url: string;
  publicId: string;
}

export interface ImageStorageProvider {
  store(buffer: Buffer, id: string): Promise<StoredImage>;
}
