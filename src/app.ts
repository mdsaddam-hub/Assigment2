import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { authRoute } from "./modules/auth/auth.route.js";
import fs from "fs";
import logger from "./middleware/logger.js";
import globalErrorHandler from "./middleware/golbalErrorHandler.js";
import cors from "cors";
import cooiceParser from "cookie-parser";
import { eventRoute } from "./modules/event/event.route.js";
import { bookingRoute } from "./modules/booking/booking.route.js";
const app: Application = express();

const  corsOptions = {
  origin: 'http://localhost:8000',
  optionsSuccessStatus: 200 // some legacy browsers (IE11, various SmartTVs) choke on 204
}

app.use(cors(corsOptions));
app.use(cooiceParser());
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.use(logger);

app.use("/api/v1/auth/signup", authRoute);
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/events",eventRoute)
app.use("/api/v1/events/:id",eventRoute)
app.use("/api/v1/bookings",bookingRoute)

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "PH",
  });
});

app.use(globalErrorHandler);

export default app;