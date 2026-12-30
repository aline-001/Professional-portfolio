# Asimwe Aline - Portfolio

My portfolio website, live at [asimwealine.vercel.app](https://asimwealine.vercel.app).

- **Frontend:** React, Vite and plain CSS (`src/index.css`)
- **Backend:** a Vercel Function (`api/contact.js`) that emails me messages from the contact form through [Resend](https://resend.com)

## Run it locally

```bash
npm install
npm run dev     # website only
npm test        # backend tests
```

To run the contact form too, copy `.env.example` to `.env.local`, fill it in and use `npx vercel dev`.

## Setup in Vercel

In Vercel, open the project's **Settings > Environment Variables**, add these, then redeploy:

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | An API key from Resend |
| `ADMIN_PASSWORD` | The password for `/admin`, 12 characters or more |
| `CONTACT_FROM` | Optional. A sender address on a domain verified in Resend |

## Updating the content

Add, edit and order works and their pictures at `/admin`. This needs a public Vercel Blob store connected to the project.

The other text (experience, skills) is in `src/constants.js`. The resume is `public/asimwe_aline_cv.pdf`.
