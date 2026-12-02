# HireBoard

HireBoard is a job board built with React, Vite, Redux, Express, and MongoDB through Mongoose. Applicants can search jobs, apply, and track their application status. Recruiters can register companies, post jobs, review applicants, and update application status.

## Local setup

From the repository root, with Node.js 20.19+ (22+ recommended) and npm installed:

```sh
npm ci
npm ci --prefix FrontEnd
cp .env.example .env
```

Set `SECRET_KEY` in `.env` to a random value generated with `openssl rand -hex 32`. Start MongoDB locally or point `MONGODB_URI` to an existing development database. For example, with Docker:

```sh
docker run --rm -p 127.0.0.1:27017:27017 mongo:7
```

Then build and serve the full app from the repository root:

```sh
npm run build
npm start
```

Open [localhost:3000](http://localhost:3000). For hot reload, run `npm run dev` for the API and `npm run dev --prefix FrontEnd` for Vite in separate terminals. Open the URL Vite prints. Its proxy forwards `/api` requests to the local API.

Profile photos and company logos are optional. Set `CLOUD_NAME`, `API_KEY`, and `API_SECRET` to use Cloudinary uploads.

## Verify the hiring workflow

Run `npm test` with MongoDB available. The test uses a temporary database on the configured MongoDB server and deletes it when finished. It exercises real HTTP requests, sign-in cookies, recruiter ownership, and the applicant's updated status.

To try it in the UI, sign up as a recruiter, register a company, and post a job. Sign in as an applicant in a separate browser profile, open the job and apply. Return to the recruiter's Applicants page and accept the application. Refresh the applicant's Profile page to see the updated status.

## Deployment

For a same-origin deployment, run the two `npm ci` commands and `npm run build` during the build step, then run `npm start`. Set `NODE_ENV=production` and serve over HTTPS. Express serves the frontend, handles direct links such as `/login`, and exposes the API under `/api/v1`. A separately hosted frontend should proxy `/api` to the backend and rewrite frontend routes to `index.html` so the browser uses one origin for cookie authentication.

### Vercel preview

Use the repository root as the Vercel project root and keep the build settings in
`vercel.json`. The build publishes the Vite bundle through Vercel's CDN, and the
Express function serves the same-origin `/api/v1` endpoints.

Set `MONGODB_URI` and a distinct `SECRET_KEY` in the Vercel Preview environment.
Use an Atlas database reserved for deployed testing, such as `hireboard_preview`.
The database user needs read/write access, and Atlas must allow the function's
outbound connections. Add the three Cloudinary values only if testing uploads.
Use a separate database and credentials for Production.
