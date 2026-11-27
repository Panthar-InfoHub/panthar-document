import { MongoClient, Db, Collection, ObjectId } from "mongodb";

const uri = process.env.DATABASE_URL || "";

if (!uri) {
  throw new Error("Please add your Mongo URI to .env (DATABASE_URL)");
}

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export async function getDb(): Promise<Db> {
  const client = await clientPromise;
  // Default database from connection URI (e.g. kavachx)
  return client.db("kavachx");
}

export function toObjectId(id: unknown): ObjectId | null {
  if (!id) return null;
  if (id instanceof ObjectId) return id;
  const str = String(id).trim();
  if (ObjectId.isValid(str) && str.length === 24) {
    try {
      return new ObjectId(str);
    } catch {
      return null;
    }
  }
  return null;
}

export function serializeDoc<T extends Record<string, any>>(doc: T | null): any {
  if (!doc) return null;
  const serialized: Record<string, any> = { ...doc };
  if (doc._id) {
    serialized.id = doc._id.toString();
  }
  if (doc.organizationId && typeof doc.organizationId === "object") {
    serialized.organizationId = doc.organizationId.toString();
  }
  if (doc.createdById && typeof doc.createdById === "object") {
    serialized.createdById = doc.createdById.toString();
  }
  if (doc.userId && typeof doc.userId === "object") {
    serialized.userId = doc.userId.toString();
  }
  if (doc.documentId && typeof doc.documentId === "object") {
    serialized.documentId = doc.documentId.toString();
  }
  return serialized;
}

export function serializeDocs<T extends Record<string, any>>(docs: T[]): any[] {
  return docs.map(serializeDoc);
}

// Collection accessors matching MongoDB Atlas schema
export async function getDocumentsCol(): Promise<Collection<any>> {
  const db = await getDb();
  return db.collection("Document");
}

export async function getUsersCol(): Promise<Collection<any>> {
  const db = await getDb();
  return db.collection("User");
}

export async function getOrganizationsCol(): Promise<Collection<any>> {
  const db = await getDb();
  return db.collection("Organization");
}

export async function getMembershipsCol(): Promise<Collection<any>> {
  const db = await getDb();
  return db.collection("Membership");
}

export async function getAuditLogsCol(): Promise<Collection<any>> {
  const db = await getDb();
  return db.collection("DocumentAuditLog");
}

export async function getSignaturesCol(): Promise<Collection<any>> {
  const db = await getDb();
  return db.collection("DocumentSignature");
}

export async function getRevisionsCol(): Promise<Collection<any>> {
  const db = await getDb();
  return db.collection("DocumentRevision");
}

export async function getTemplatesCol(): Promise<Collection<any>> {
  const db = await getDb();
  return db.collection("CustomTemplate");
}

export async function getWebhooksCol(): Promise<Collection<any>> {
  const db = await getDb();
  return db.collection("WebhookEndpoint");
}

export { ObjectId };
export default clientPromise;
