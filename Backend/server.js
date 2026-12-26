import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import UploadRoute from "./routes/VideoUploadAuth.route.js";
import { connect } from "./config/Postgresh.config.js";
import {ConnnectRedish} from './config/Redis.config.js'
import Authrouter from "./routes/Auth.route.js";
import VideoRoute from './routes/VideoStream.route.js'
dotenv.config();

const app = express();


connect()
await ConnnectRedish()
app.use(cors({
    origin:"http://localhost:5173",
    credentials:true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/v1/upload',UploadRoute)
app.use('/api/v1/auth',Authrouter)
app.use('/api/v1/video',VideoRoute)


app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running!"
  });
});


const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});