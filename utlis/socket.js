import { Server } from "socket.io";
import crypto from "crypto";
import Chat from "../model/Chat.js";

const generateUniqueId = (userId, targetId) => {
  return crypto
    .createHash("sha256")
    .update([userId, targetId].sort().join("$"))
    .digest("hex");
};

const initializeSocket = (server) => {
  // Create Socket.IO Server
  const io = new Server(server, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  });

  // Listen for new client connections
  io.on("connection", (socket) => {
    console.log(`Socket Connected : ${socket.id}`);

    // Join Chat Room
    socket.on("joinRoom", ({ firstName, userId, targetId }) => {
      const roomId = generateUniqueId(userId, targetId);

      socket.join(roomId);

      console.log(`${firstName} joined room ${roomId}`);
    });

    // Send Message
    socket.on(
      "sendMessage",
      async ({
        firstName,
        lastName,
        userId,
        targetId,
        content,
      }) => {
        try {
          const roomId = generateUniqueId(userId, targetId);

          let chat = await Chat.findOne({
            participants: {
              $all: [userId, targetId],
            },
          });

          if (!chat) {
            chat = new Chat({
              participants: [userId, targetId].sort(), // Keep order consistent
              messages: [],
            });
          }

          chat.messages.push({
            senderId: userId,
            content
          });

          await chat.save();

          io.to(roomId).emit("receiveMessage", {
            senderId: userId,
            content,
            firstName,
            lastName,
            createdAt: new Date(),
          });
        } catch (err) {
          console.error("Error saving message:", err);
        }
      }
    );

    // Disconnect
    socket.on("disconnect", () => {
      console.log(`Socket Disconnected : ${socket.id}`);
    });
  });
};

export default initializeSocket;

