# Images and files

## The limits
- Copy `assets/file-limits.ts` to `lib/file-limits.ts`, and leave only the kinds that the product uses. Without TypeScript,
  write the same table once in the language of the project.
- 1 MB is 1024 x 1024 bytes in all the checks.
- **Why 10 MB for a photo:** the photo of a phone fits, and nobody has to reduce it before. What is saved weighs much less.
- **HEIC is not in the list on purpose.** Browsers other than Safari do not show it, and sharp does not read it. With this
  list in `accept`, an iPhone converts the photo to JPG by itself.
- SVG is not accepted from people, because it can have scripts. See `security`.
- Check that the storage allows the limit. The free plan of Supabase accepts 50 MB for each file at most.
- A kind that is not in the table needs its own row, with the agreement of the user.

## The path of a file
```
1. The browser checks type, size, and quantity, and helps the person. It protects nothing.
2. It asks the server for permission, with the name, the type, and the size.
3. The server checks who it is, the limits, and how many it already has. It signs a permission of a few minutes, for one file
   with a random name, in a temporary folder.
4. The browser sends the file directly to the storage, with real progress.
5. The browser says that it finished. The server reads the real size and content from the storage, not what the browser says.
6. Image: convert it, save the result in its final place, and delete the temporary one. Other files: move them.
7. The path, type, size, and, for an image, width and height are saved in the database.
```

- **The limit is also in the storage:** in Supabase, `file_size_limit` and `allowed_mime_types` of the bucket. In S3, sign the exact
  size: `ContentLength` in the command. With `getSignedUrl`, the type is only signed if you ask for it, with
  `signableHeaders: new Set(["content-type"])`.
- **Delete what was abandoned:** the temporary folder is emptied after one day, with a rule of the storage or a scheduled job.
- **A small file can go through your server** if every step allows its size. Next.js accepts 1 MB in a Server Action by default,
  and Vercel 4.5 MB in a normal function. Our limits are larger, so the direct way is the default.
- Over 6 MB, Supabase recommends an upload that can continue if the connection fails.
- Converting many images, or reading a spreadsheet, runs in the background.
- When a record is deleted or its photo changes, the old file is deleted too, following `database`.

## Convert the images
Copy `assets/images.ts` to the server, next to `file-limits.ts`. It needs `sharp`, which is a new dependency: show it in the plan.

```ts
import { prepareImage } from "./images";

const { data, width, height } = await prepareImage(original, "profilePhoto");
```

It reads the real content, and rejects what is not JPG, PNG, or WebP, what is damaged, and more than 50 million pixels, because a small
file can open into a huge image. It never makes a small image larger, so the screen still crops it to its shape. An animation keeps only its first image.

- Save one good version, and let the framework or the storage create the smaller ones. Do not save six sizes by hand.
- If the product needs the original, such as photographs that are sold, keep it in private, and remember that it still has the
  location.
- In another language, use its known library with the same steps: check, turn, reduce, convert, and clean.

## Show the images
1. **The size that is seen,** not the original. In Next.js, `next/image` with a correct `sizes`. In HTML, `srcset` with `sizes`.
2. **Always `width` and `height`,** or a box with a fixed proportion. Without them, the page jumps.
3. **What is below loads late:** `loading="lazy"`. The main image of the top never does: `loading="eager"` and
   `fetchPriority="high"`. In Next.js 16, `priority` is deprecated.
4. **Private images do not pass through the optimizer of Next.js:** use `unoptimized` and a link that expires. The optimizer does
   not know who can see them, and keeps a copy.
5. An icon is SVG from your own code, not a photo. A long video goes to a service made for it, and an animation is a short MP4,
   not a GIF.
6. If a person has no photo, show their initials, without asking for anything from the network.

## Sources
- web.dev, image performance: https://web.dev/learn/performance/image-performance
- Next.js, Image: https://nextjs.org/docs/app/api-reference/components/image
- sharp, reading and saving: https://sharp.pixelplumbing.com/api-constructor and https://sharp.pixelplumbing.com/api-output
- WebKit, HEIC and the accepted types: https://bugs.webkit.org/show_bug.cgi?id=267277
- Supabase, limits: https://supabase.com/docs/guides/storage/uploads/file-limits
- Supabase, uploads: https://supabase.com/docs/guides/storage/uploads/standard-uploads
- Vercel, size of a request: https://vercel.com/changelog/vercel-functions-now-support-request-bodies-up-to-20mib
- OWASP, file upload: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
