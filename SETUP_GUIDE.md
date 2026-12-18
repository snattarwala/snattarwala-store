# Setup guide (search popup + blog)

## 1. Run the project

You need Node.js 20.9 or newer.

1. Extract all three zip files into the same **new folder**, so they combine into one
   `snattarwala-store` folder. Do not extract over your current project.
2. Copy the `.env.local` file from your current project into this folder.
   (No file yet? Copy `.env.example` to `.env.local` and fill it in.)
3. In this folder run:

       npm install
       npm run dev

4. Open http://localhost:3000. The blog is at http://localhost:3000/blog.

Check commands: `npm test` (lint and type check) and `npm run build`.

## 2. Set up the blog database (once)

Until this is done, the blog shows the 12 starter articles, but you cannot edit them.

1. Supabase dashboard -> **SQL Editor** -> **New query**.
2. Paste everything from `supabase/migrations/20261128_create_blog.sql` and click **Run**.
   If Supabase warns about a "destructive operation", this refers to the lines that
   re-create the blog's own security rules. No existing table or data is changed.
3. Open http://localhost:3000/admin -> **Blog Posts**.

The image storage space (`sn-blog-images`) is created by the same file.

## 3. Managing the blog

Admin panel -> **Marketing & Growth** -> **Blog Posts**

- **New article**: write, preview, then **Save draft** or **Publish**.
- A future date in "Publish date & time (India)" schedules the article.
- Edit, unpublish and delete from the list or inside the article.
- **Page settings**: banner image, headings and article order.

Writing tips: leave an empty line between paragraphs, start a heading with `## `,
a bullet with `- ` and a large quote with `> `. The toolbar does this for you.

## Publish times

The starter articles use the times in your PDF: articles 1-6 on 28 November 2026 and
7-12 on 29 November 2026 (10:00 to 17:30 India time). Each one appears by itself when
its time arrives.

## Please check before going live

- Cover pictures were chosen from images already in the project. Replace them with your own.
- Key takeaways, large quotes, categories and tags were added to match the design.
  The article text itself is from your PDF.
- The internal link phrases listed in the PDF do not appear word for word in the article
  text, so no links were added inside the text. Use the link button in the editor to add them.
