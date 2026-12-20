import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { userRoute } from "./modules/user/user.route.js";
import { authRoute } from "./modules/auth/auth.route.js";
import fs from "fs";
import logger from "./middleware/logger.js";
import globalErrorHandler from "./middleware/golbalErrorHandler.js";
import cors from "cors";
import cooiceParser from "cookie-parser";
//import { userRoute } from "./modules/user.route.js";
//import { profileRoute } from "./modules/profile/profile.route";
//import { authRoute } from "./modules/auth/auth.route";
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

app.use("/api/v1/auth/signup", userRoute);
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/users", userRoute);
//app.use("/api/v1/auth", authRoute);
//app.use("/api/v1/profiles", profileRoute);
//app.use ("/api/v1/profiles"); 

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "PH",
  });
});

app.use(globalErrorHandler);

export default app;