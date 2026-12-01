import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("Set MONGODB_URI in .env.local first.");

const jobs = [
  {
    demoId: "react-developer",
    title: "React Developer",
    company: "Demo Studio",
    location: "Remote",
    salary: "₹8–12 LPA",
    type: "Remote",
    category: "Frontend Development",
    description: "Build accessible React components and maintain a Next.js web app in JavaScript.",
    skills: ["React.js", "Next.js", "JavaScript"],
  },
  {
    demoId: "frontend-developer",
    title: "React Frontend Developer",
    company: "Demo Products",
    location: "Pune",
    salary: "₹7–10 LPA",
    type: "Full-time",
    category: "Frontend Development",
    description: "Implement responsive user interfaces in React and integrate them with REST APIs.",
    skills: ["React.js", "JavaScript", "CSS", "REST APIs"],
  },
  {
    demoId: "next-engineer",
    title: "React and Next.js Engineer",
    company: "Demo Labs",
    location: "Remote",
    salary: "₹10–14 LPA",
    type: "Remote",
    category: "Frontend Development",
    description: "Develop a Next.js storefront with React, JavaScript, and automated tests.",
    skills: ["React.js", "Next.js", "JavaScript", "Testing"],
  },
];

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
try {
  const result = await client.db("jobhub").collection("jobs").bulkWrite(
    jobs.map((job) => ({
      updateOne: {
        filter: { demoId: job.demoId },
        update: { $setOnInsert: job },
        upsert: true,
      },
    })),
  );
  console.log(`Demo jobs ready. Added ${result.upsertedCount}, already present ${result.matchedCount}.`);
} finally {
  await client.close();
}
