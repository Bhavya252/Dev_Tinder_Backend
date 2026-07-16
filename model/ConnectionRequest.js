import mongoose from "mongoose";

const connectionRequestSchema = new mongoose.Schema({
    fromUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    toUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status:{
        type : String,
        enum:{
            values:["interested","ignored"],
            message:"Invalid status"
        }
    }

},{
    timestamps : true
}

)

const ConnectionRequest = mongoose.model("ConnectionRequest",connectionRequestSchema);

export default ConnectionRequest;