import express from "express";
const app = express();
import cors from "cors";
import mongoose from "mongoose";
import applicationRoutes from "./routes/applicationRoutes.js";
import dotenv from "dotenv";

// to fetch and store data

dotenv.config();

//cors setup
app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((error) => console.log("MongoDB connection error:", error));

// routes
app.use("/api/applicants", applicationRoutes);
//default apge
app.get("/", (req, res) => {
  res.send("welcome to the backend kinza");
});

export default app;
