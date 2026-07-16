import express from "express";
import authVerify from "../middleware/auth.js";
import Chat from "../model/Chat.js";
import User from "../model/User.js"

const router = express.Router();

router.get("/chat/:targetId",authVerify,async(req,res)=>{
    try{
        const userId = req.user._id;
        const targetId = req.params.targetId;

        const targetUser = await User.findById(targetId);
        if(!targetUser){
            return res.status(404).json({message:"Target user not found"});
        }

        const chat = await Chat.findOne({
            participants: { $all: [userId, targetId] }
        }).populate("messages.senderId", "firstName lastName email");

        if(!chat){
            return res.status(200).json({
                user:targetUser,
                chat: []
            });
        }

        res.status(200).json({
            user:targetUser,
            chat: chat.messages
        });

    }
    catch(err){
        res.status(500).json({message:`Server error ${err.message}`})
    }
})

export default router;