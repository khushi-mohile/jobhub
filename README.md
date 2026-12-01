# JobHub

JobHub is a job board built with Next.js, TypeScript, and MongoDB. Candidates can browse and filter listings, create a profile, get personalized recommendations, and track applications. Ollama runs the model locally for recommendation ranking and editable cover letter drafts.

## Features

### Job discovery

- Browse featured jobs and search by title, company, or skill.
- Filter listings by category and job type, then open a job to see its details and required skills.

### Candidate profile and AI

- Save a headline, experience, education, projects, job expectations, preferred role, and skills in **My Profile**.
- Get exact recommendations based on the preferred role and all saved skills. Ollama ranks the shortlist using the saved profile, with a built-in ranking available when the model is offline.
- Browse **Related Jobs** to see partial matches and which skills each posting doesn’t list.
- Generate an editable cover letter draft from the saved profile and selected job description.

### Applications and admin review

- Register, sign in, submit applications, and track their status from the candidate dashboard.
- Review applications in a separate admin dashboard and update their status to Submitted, Reviewing, Shortlisted, or Rejected.

## Skills and technologies used

| Area | Skills and technologies |
| --- | --- |
| Frontend | React, TypeScript, Tailwind CSS, responsive layouts, React Hook Form, and Zod |
| State and server data | Zustand for shared job filters and TanStack Query for paginated listings and recommendation caching |
| Full-stack development | Next.js App Router, server and client components, and REST API routes |
| Database | MongoDB and the Node.js driver for queries, persistence, and demo data seeding |
| Authentication | Signed session cookies, scrypt password hashing, and separate candidate and admin access |
| AI integration | Ollama, Qwen2.5 1.5B, prompt design, structured response validation, and fallback ranking |

## Run the local demo

You’ll need Git, Node.js 22 or newer, [MongoDB Community Server](https://www.mongodb.com/docs/manual/installation/), and [Ollama](https://ollama.com/download). Start MongoDB and Ollama on your machine before running JobHub.

### 1. Install the project

```sh
git clone https://github.com/khushi-mohile/jobhub.git
cd jobhub
npm ci
```

### 2. Configure the local environment

Create a file named `.env.local` in the project root and copy the contents of [`.env.example`](.env.example) into it. The defaults point to MongoDB on port 27017 and Ollama on port 11434. Generate a session secret and paste the output after `USER_SESSION_SECRET=` in `.env.local`:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

### 3. Download the model and load sample jobs

```sh
ollama pull qwen2.5:1.5b
npm run seed:demo
npm run dev
```

If Ollama isn’t already running, start the Ollama app or run `ollama serve` in a separate terminal. The seed command adds three fictional listings to the `jobhub` database configured in `.env.local`. Running it again reuses the existing demo listings.

### 4. Try the AI features

1. Open [JobHub](http://localhost:3000), sign up with a local test account, and go to **My Profile**.
2. Set **Preferred role** to `React Developer` and **Skills** to `React, Next, JS`. Optionally add a project, such as “Built a recipe finder with React and Next.js.” Save the profile.
3. Under **Recommended Jobs**, look for **React Developer** and **React and Next.js Engineer**. **Ranked with AI using your profile** confirms Ollama returned a valid ranking. Under **Related Jobs**, **React Frontend Developer** shows why it fell short of an exact match.
4. Open one of the demo listings, choose **Apply Now**, then click **Draft with AI** beside the empty cover letter field. The draft appears in the text area for review and editing.

### If AI doesn’t respond

Open the development-only [Ollama test endpoint](http://localhost:3000/api/ai/test). A successful check returns `"success": true` with a model response. If it fails, make sure Ollama is running and use `ollama list` to check that the configured model is installed. If recommendations show **Ranked by your preferred role and skills**, JobHub used its built-in ranking. Related Jobs also works with Ollama offline.
