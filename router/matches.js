import express from 'express';
import authVerify from '../middleware/auth.js';

import Match from '../model/Match.js';


const router = express.Router();

router.get("/matches",authVerify,async(req,res)=>{
    try{

        const userId = req.user._id;

        const matches = await Match.find({
            users: userId
        }).populate( "users","firstName lastName email age gender skills about photoUrl");

        res.status(200).json({ matches });
    }
    catch(err){
        res.status(500).json({message:`Server error ${err.message}`})
    }
})

export default router;