# Geethanjali Mehendi Art

This is a responsive, static website. Open `index.html` in a browser to preview it locally. The production build uses Node.js and has no package dependencies.

## Add photos

To add the artist portrait, place the photo in `assets` and set `artistPhoto` in `site.js` to a path such as `'assets/artist.jpg'`.

Gallery photos live in `assets/gallery` as `mehendi-01.jpg` through `mehendi-15.jpg`. Replace these files to update the gallery. The gallery displays three square previews at a time. Change `galleryPhotos` in `site.js` and the photo check in `build.mjs` if you need different file names or a different number of photos.

## Enquiries

The form prepares a message and opens WhatsApp for the visitor to send. It includes the selected service and any optional event details. The website does not store enquiries. Contact links also provide direct access to WhatsApp, email, Instagram and the supplied Google links.

## Deploy to Vercel

1. Put the contents of this folder in a Git repository. The project root must contain `vercel.json`, `package.json`, and `index.html`.
2. In Vercel, select **Add New → Project** and import the repository. If this folder is inside a larger repository, set the Root Directory to this folder.
3. Select **Other** for the framework preset. The included configuration sets the build command to `node build.mjs` and the output directory to `dist`.
4. Deploy. The site needs no environment variables or package dependencies.

For a local build, run `npm run build`. The generated `dist` folder contains the files served to visitors. From this folder, you can also run `npx vercel` for a preview or `npx vercel --prod` for production, then follow the sign-in and project prompts.
