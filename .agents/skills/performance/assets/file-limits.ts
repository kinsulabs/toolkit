/** The only place with the limits of the files. The form, the server, and the text on the screen read them from here. */
const MEGABYTE = 1024 * 1024;

export interface FileLimit {
  /** For the `accept` attribute of the field: `types.join(",")`. */
  types: readonly string[];
  /** How the types are shown to people. */
  names: readonly string[];
  maxBytes: number;
  maxFiles: number;
}

const PHOTO = {
  // Without HEIC, an iPhone sends JPG by itself.
  types: ["image/jpeg", "image/png", "image/webp"],
  names: ["JPG", "PNG", "WebP"],
  maxBytes: 10 * MEGABYTE,
} as const;

export const FILE_LIMITS = {
  profilePhoto: { ...PHOTO, maxFiles: 1 },
  image: { ...PHOTO, maxFiles: 10 },
  document: {
    types: ["application/pdf"],
    names: ["PDF"],
    maxBytes: 10 * MEGABYTE,
    maxFiles: 5,
  },
  spreadsheet: {
    // By extension, because Windows gives a CSV the type of Excel.
    types: [".csv", ".xlsx"],
    names: ["CSV", "XLSX"],
    maxBytes: 5 * MEGABYTE,
    maxFiles: 1,
  },
  video: {
    types: ["video/mp4"],
    names: ["MP4"],
    maxBytes: 50 * MEGABYTE,
    maxFiles: 1,
  },
} as const satisfies Record<string, FileLimit>;

export type FileKind = keyof typeof FILE_LIMITS;

export function toMegabytes(bytes: number): number {
  return bytes / MEGABYTE;
}
