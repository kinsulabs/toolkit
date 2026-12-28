/** Prepares the images that people upload. Only for the server. */
import sharp from "sharp";

import { FILE_LIMITS } from "./file-limits";

/** A small file can open into a huge image and use all the memory. A phone photo of 48 megapixels fits. */
const MAX_PIXELS = 50_000_000;
const ACCEPTED_FORMATS = new Set(["jpeg", "png", "webp"]);

const SHAPES = {
  profilePhoto: { width: 512, height: 512, fit: "cover" },
  image: { width: 2048, height: 2048, fit: "inside" },
} as const;

export type ImageKind = keyof typeof SHAPES;
export type ImageProblem =
  "too-big" | "too-many-pixels" | "wrong-type" | "damaged";

export class ImageRejectedError extends Error {
  constructor(
    readonly problem: ImageProblem,
    options?: ErrorOptions,
  ) {
    super(`The image was rejected: ${problem}`, options);
    this.name = "ImageRejectedError";
  }
}

export interface PreparedImage {
  data: Buffer;
  contentType: "image/webp";
  width: number;
  height: number;
}

/** Turns, reduces, and saves as WebP. The location and the other hidden data are not copied. */
export async function prepareImage(
  original: Uint8Array,
  kind: ImageKind,
): Promise<PreparedImage> {
  if (original.byteLength > FILE_LIMITS[kind].maxBytes)
    throw new ImageRejectedError("too-big");
  await checkContent(original);

  try {
    const { data, info } = await sharp(original, {
      limitInputPixels: MAX_PIXELS,
      autoOrient: true,
    })
      .resize({ ...SHAPES[kind], withoutEnlargement: true })
      .webp()
      .toBuffer({ resolveWithObject: true });
    return {
      data,
      contentType: "image/webp",
      width: info.width,
      height: info.height,
    };
  } catch (cause) {
    throw new ImageRejectedError("damaged", { cause });
  }
}

async function checkContent(original: Uint8Array): Promise<void> {
  const { format, width, height } = await sharp(original, {
    limitInputPixels: false,
  })
    .metadata()
    .catch((cause: unknown) => {
      throw new ImageRejectedError("wrong-type", { cause });
    });
  if (!ACCEPTED_FORMATS.has(format)) throw new ImageRejectedError("wrong-type");
  if (width * height > MAX_PIXELS)
    throw new ImageRejectedError("too-many-pixels");
}
