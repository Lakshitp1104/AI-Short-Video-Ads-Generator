import "./configs/instrument.mjs"

import "dotenv/config";
import express, { NextFunction, Request, Response } from 'express';
import cors from "cors";
import { clerkMiddleware } from '@clerk/express' 
import clerkWebhooks from "./controllers/clerk.js";
import * as Sentry from "@sentry/node"
import userRouter from "./routes/userRoutes.js";
import projectRouter from "./routes/projectRoutes.js";
import "./configs/instrument.mjs";

const app = express();

// Middleware
app.use(cors())

app.post('/api/clerk',express.raw({ type: 'application/json' }), clerkWebhooks)

app.use(express.json());
app.use(clerkMiddleware())

const port = process.env.PORT || 5000;

app.get('/', (req: Request, res: Response) => {
    res.send('Server is Live!');
});

app.get("/debug-sentry", function mainHandler(req, res) {
  throw new Error("My first Sentry error!");
});

app.use('/api/user', userRouter)
app.use('/api/project', projectRouter)

// The error handler must be registered before any other error middleware and after all controllers
Sentry.setupExpressErrorHandler(app);

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    res.statusCode = 500;
    const sentryResponse = res as Response & { sentry?: string };
    res.end((sentryResponse.sentry ?? "") + "\n");
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});

