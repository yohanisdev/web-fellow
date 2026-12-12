export interface BsSubtopic {
  title: string;
  url: string;
  linkLabel: string;
}

export interface BsStudyInput {
  header: string;
  imageUrl: string;
  description: string;
  subtopics: BsSubtopic[];
}

export const MAX_BS_IMAGE_BYTES = 3 * 1024 * 1024;

export function validateBsStudyInput(value: unknown): { data?: BsStudyInput; error?: string } {
  if (!value || typeof value !== "object") return { error: "Provide the study card details." };
  const body = value as Record<string, unknown>;
  const header = typeof body.header === "string" ? body.header.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
  if (!header || header.length > 160) return { error: "Header is required and must be 160 characters or fewer." };
  if (!description || description.length > 10000) return { error: "Description is required and must be 10,000 characters or fewer." };
  const imageMatch = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(imageUrl);
  if (!imageMatch || Buffer.from(imageMatch[2], "base64").byteLength > MAX_BS_IMAGE_BYTES) {
    return { error: "Choose a valid JPG, PNG, WebP, or GIF image up to 3 MB." };
  }
  if (!isValidImageSignature(imageMatch[1], Buffer.from(imageMatch[2], "base64"))) {
    return { error: "The uploaded file does not match its image type." };
  }
  if (!Array.isArray(body.subtopics)) return { error: "Provide a valid subtopic list." };
  const subtopics: BsSubtopic[] = [];
  for (const entry of body.subtopics) {
    if (!entry || typeof entry !== "object") return { error: "Each subtopic must include a title." };
    const item = entry as Record<string, unknown>;
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const url = typeof item.url === "string" ? item.url.trim() : "";
    const linkLabel = typeof item.linkLabel === "string" ? item.linkLabel.trim() : "";
    if (!title || title.length > 160 || url.length > 2048 || linkLabel.length > 120) {
      return { error: "Subtopic titles are required; titles, URLs, or link labels are too long." };
    }
    if (url && !isSafeHttpUrl(url)) return { error: `The URL for “${title}” must be a valid http or https address.` };
    subtopics.push({ title, url, linkLabel });
  }
  return { data: { header, description, imageUrl, subtopics } };
}

export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function isValidImageSignature(type: string, bytes: Buffer): boolean {
  if (type === "image/jpeg") return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[bytes.length - 2] === 0xff && bytes[bytes.length - 1] === 0xd9;
  if (type === "image/png") return bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === "image/gif") return bytes.subarray(0, 6).toString("ascii").match(/^GIF8[79]a$/) !== null;
  if (type === "image/webp") return bytes.length > 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
  return false;
}
