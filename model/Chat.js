import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    seen: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const ChatSchema = new mongoose.Schema({

    participants: [ {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
    ],
    messages: [messageSchema],

},
{
    timestamps: true
}
)

const Chat = mongoose.model("Chat",ChatSchema);
export default Chat;