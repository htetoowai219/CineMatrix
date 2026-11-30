import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDb from "./db/connectDb";

import userRoutes from "./routes/user.route";
import movieRoutes from "./routes/movie.route";
import cinemaRoutes from "./routes/cinema.route";
import templateRoutes from "./routes/template.route";
import screeningRoutes from "./routes/screening.route";
import bookingRoutes from "./routes/booking.route";
import { reconcileExpiredSeatLocks } from "./controllers/booking.controller";
import { connectRedis, isRedisAvailable } from "./utils/redis.util";

dotenv.config();

const app: Express = express();

const PORT = process.env.PORT || 3000;
const frontendClient = process.env.FRONTEND_CLIENT;
const frontendAdmin = process.env.FRONTEND_ADMIN;
if (!frontendClient) {
  throw new Error("FRONTEND_CLIENT environment variable is missing");
}
if (!frontendAdmin) {
  throw new Error("FRONTEND_ADMIN environment variable is missing");
}
if (!process.env.ACCESS_TOKEN_SECRET) {
  throw new Error("ACCESS_TOKEN_SECRET environment variable is missing");
}
if (!process.env.REFRESH_TOKEN_SECRET) {
  throw new Error("REFRESH_TOKEN_SECRET environment variable is missing");
}

app.use(
  cors({
    origin: [frontendClient, frontendAdmin],
    credentials: true,
  }),
);
app.use(express.json());

app.use("/user", userRoutes);
app.use("/movie", movieRoutes);
app.use("/cinema", cinemaRoutes);
app.use("/template", templateRoutes);
app.use("/screening", screeningRoutes);
app.use("/booking", bookingRoutes);

app.use((_req: Request, res: Response) => {
  return res.status(404).json({ message: "Route not found." });
});

app.use(
  (
    err: Error & { status?: number },
    _req: Request,
    res: Response,
    _next: NextFunction,
  ) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ message: "Invalid JSON payload." });
    }
    console.error("Unhandled error:", err);
    const status =
      err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
    return res.status(status).json({
      message: status < 500 ? err.message : "Internal server error.",
    });
  },
);

const start = async () => {
  await connectDb();

  // Best-effort Redis warm-up for seat locks. A Redis outage must not prevent
  // the API from starting; lock requests will fail until Redis reconnects.
  try {
    await connectRedis();
    if (isRedisAvailable()) {
      console.log("Connected to Redis");
    }
  } catch (error) {
    console.error("Redis warm-up failed:", error);
  }

  // Periodic cleanup: release seats whose 10-minute Redis hold expired.
  // Pending bookings are intentionally left for staff or the customer to resolve.
  setInterval(() => {
    void reconcileExpiredSeatLocks();
  }, 30_000);

  app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
  });
};

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
