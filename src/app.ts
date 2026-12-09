import express, { Application, Request, Response } from "express";
import cors from "cors";
import { prisma } from "./lib/prisma.js";

const app: Application = express();

app.use(cors());
app.use(express.json());

app.get("/", async (req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: "success",
      message: "LabControl API is running and connected to MySQL database via Prisma 7 MariaDb adapter.",
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: "Database connection failed",
      error: error.message,
    });
  }
});

export default app;
