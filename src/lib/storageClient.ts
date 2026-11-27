import crypto from "crypto";
import fs from "fs";
import path from "path";

export interface StorageConfig {
  endpoint?: string;
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  bucketName?: string;
  publicDomain?: string;
}

export const storageConfig: StorageConfig = {
  endpoint: process.env.S3_ENDPOINT, // e.g. "https://<accountid>.r2.cloudflarestorage.com"
  region: process.env.S3_REGION || "auto",
  accessKeyId: process.env.S3_ACCESS_KEY_ID,
  secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  bucketName: process.env.S3_BUCKET_NAME || "kavachx-documents",
  publicDomain: process.env.S3_PUBLIC_DOMAIN, // e.g. "https://files.pantharinfohub.com"
};

export const isCloudStorageConfigured = Boolean(
  storageConfig.accessKeyId &&
  storageConfig.secretAccessKey &&
  storageConfig.bucketName
);

// --- AWS Signature Version 4 (SigV4) Implementation for Zero-Dependency S3 / Cloudflare R2 ---

function hmac(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function hashSha256(data: string | Buffer): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function getSigningKey(secretKey: string, date: string, region: string, service: string = "s3"): Buffer {
  const kDate = hmac("AWS4" + secretKey, date);
  const kRegion = crypto.createHmac("sha256", kDate).update(region, "utf8").digest();
  const kService = crypto.createHmac("sha256", kRegion).update(service, "utf8").digest();
  return crypto.createHmac("sha256", kService).update("aws4_request", "utf8").digest();
}

/**
 * Uploads a file directly to Cloudflare R2 / AWS S3 or falls back to local storage.
 */
export async function uploadObject(options: {
  key: string;
  buffer: Buffer;
  contentType: string;
  isPublic?: boolean;
}): Promise<{ url: string; key: string; provider: "s3" | "local" }> {
  const { key, buffer, contentType, isPublic = false } = options;

  if (isCloudStorageConfigured) {
    try {
      const date = new Date();
      const amzDate = date.toISOString().replace(/[:-]|\.\d{3}/g, "");
      const dateStamp = amzDate.substring(0, 8);

      const endpoint = storageConfig.endpoint
        ? storageConfig.endpoint.replace(/\/$/, "")
        : `https://${storageConfig.bucketName}.s3.${storageConfig.region}.amazonaws.com`;

      const host = new URL(endpoint).host;
      const bucket = storageConfig.bucketName!;
      const cleanKey = key.replace(/^\//, "");

      // Use path-style or virtual-hosted depending on endpoint
      const isPathStyle = endpoint.includes(".r2.cloudflarestorage.com") || endpoint.includes("localhost");
      const uploadPath = isPathStyle ? `/${bucket}/${cleanKey}` : `/${cleanKey}`;
      const payloadHash = hashSha256(buffer);

      const canonicalHeaders =
        `content-type:${contentType}\n` +
        `host:${host}\n` +
        `x-amz-content-sha256:${payloadHash}\n` +
        `x-amz-date:${amzDate}\n`;

      const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
      const canonicalRequest = `PUT\n${uploadPath}\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;

      const credentialScope = `${dateStamp}/${storageConfig.region}/s3/aws4_request`;
      const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${credentialScope}\n${hashSha256(canonicalRequest)}`;

      const signingKey = getSigningKey(storageConfig.secretAccessKey!, dateStamp, storageConfig.region, "s3");
      const signature = crypto.createHmac("sha256", signingKey).update(stringToSign, "utf8").digest("hex");

      const authHeader = `AWS4-HMAC-SHA256 Credential=${storageConfig.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

      const uploadUrl = `${endpoint}${uploadPath}`;
      const res = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": contentType,
          "x-amz-date": amzDate,
          "x-amz-content-sha256": payloadHash,
          Authorization: authHeader,
        },
        body: new Uint8Array(buffer),
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.warn(`S3 upload error: HTTP ${res.status}: ${errorText}. Falling back to local storage.`);
      } else {
        const fileUrl = storageConfig.publicDomain
          ? `${storageConfig.publicDomain.replace(/\/$/, "")}/${cleanKey}`
          : `${endpoint}${uploadPath}`;

        return {
          url: fileUrl,
          key: cleanKey,
          provider: "s3",
        };
      }
    } catch (s3Err) {
      console.warn("Failed to upload to S3/R2:", s3Err);
    }
  }

  // Local Storage Fallback: Store inside public/uploads
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const filename = `${Date.now()}_${path.basename(key)}`;
  const filePath = path.join(uploadDir, filename);
  fs.writeFileSync(filePath, buffer);

  const localUrl = `/uploads/${filename}`;
  return {
    url: localUrl,
    key: `uploads/${filename}`,
    provider: "local",
  };
}

/**
 * Generates an expiring download URL (or direct path) for a stored key.
 */
export function getStorageDownloadUrl(key: string, expiresInSeconds = 900): string {
  if (key.startsWith("http://") || key.startsWith("https://") || key.startsWith("/")) {
    return key;
  }

  if (!isCloudStorageConfigured) {
    return `/uploads/${key}`;
  }

  const endpoint = storageConfig.endpoint
    ? storageConfig.endpoint.replace(/\/$/, "")
    : `https://${storageConfig.bucketName}.s3.${storageConfig.region}.amazonaws.com`;

  const host = new URL(endpoint).host;
  const bucket = storageConfig.bucketName!;
  const cleanKey = key.replace(/^\//, "");
  const isPathStyle = endpoint.includes(".r2.cloudflarestorage.com") || endpoint.includes("localhost");
  const requestPath = isPathStyle ? `/${bucket}/${cleanKey}` : `/${cleanKey}`;

  const date = new Date();
  const amzDate = date.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.substring(0, 8);
  const credentialScope = `${dateStamp}/${storageConfig.region}/s3/aws4_request`;

  const queryParams = new URLSearchParams({
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${storageConfig.accessKeyId}/${credentialScope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expiresInSeconds),
    "X-Amz-SignedHeaders": "host",
  });

  const canonicalQuery = Array.from(queryParams.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");

  const canonicalHeaders = `host:${host}\n`;
  const canonicalRequest = `GET\n${requestPath}\n${canonicalQuery}\n${canonicalHeaders}\nhost\nUNSIGNED-PAYLOAD`;

  const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${credentialScope}\n${hashSha256(canonicalRequest)}`;
  const signingKey = getSigningKey(storageConfig.secretAccessKey!, dateStamp, storageConfig.region, "s3");
  const signature = crypto.createHmac("sha256", signingKey).update(stringToSign, "utf8").digest("hex");

  return `${endpoint}${requestPath}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}
