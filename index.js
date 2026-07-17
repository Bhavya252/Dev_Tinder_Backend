import express from 'express';

import dotenv from 'dotenv';
import connectDB from './config/database.js';
import authRoutes from "./router/auth.js";
import editRouter from "./router/editor.js";
import userFeedAndMoreRouter from "./router/userFeedAndMore.js";
import connectionRequestRouter from "./router/connection.js";  
import cookieParser from "cookie-parser";
import cors from "cors";
import matchesRouter from './router/matches.js';
import {createServer} from "http";
import{ Server } from "socket.io";
import initializeSocket from './utlis/socket.js';
import chatRouter from './router/chat.js';



const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173",
             "http://13.201.91.206",
    ],
    credentials: true
  }
});

initializeSocket(httpServer); // Initialize socket with the HTTP server
dotenv.config();
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
  res.send('Hello World!');
});



app.use("/api/auth", authRoutes);
app.use("/api/profile",editRouter)
app.use("/api/user", userFeedAndMoreRouter);
app.use("/api/users", connectionRequestRouter);
app.use("/api", matchesRouter);
app.use("/api", chatRouter);


const PORT = process.env.PORT || 5000;

// index.js
console.log(process.env.CLOUDINARY_API_KEY);


connectDB().then(()=>{
    
    httpServer.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
})
