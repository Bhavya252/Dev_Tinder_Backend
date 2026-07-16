import express from "express";
import authVerify from "../middleware/auth.js";
import User from "../model/User.js";
import bcrypt from "bcrypt";
import upload from "../middleware/upload.js";
import uploadToCloudinary from "../utlis/uploadToCloudinary.js";

const router = express.Router();

const AllowedFields =["firstName","lastName","email","age","gender","skills","about"];
router.get("/view", authVerify,async(req,res)=>{
    
    try{

        const user = req.user;
        res.status(200).json(user);

    }
    catch(err){
        res.status(500).json({message:"Server error"})
    }

})

router.patch("/edit",authVerify,async(req,res)=>{
    try{
       
        const user = req.user;
        const updates = Object.keys(req.body);
      
        const isValidOperation = updates.every((update)=>AllowedFields.includes(update));

        if(!isValidOperation){
            return res.status(400).json({message:"Invalid update fields"})
        }
        updates.forEach((update)=>{
            user[update] = req.body[update];
        })
        await user.save();
        res.status(200).json({message:"Profile updated successfully"});
    }
    catch(err){
        res.status(500).json({message:`Server error ${err.message}`})
    }
})

router.patch("/changepassword",authVerify,async(req,res)=>{
    try{
        const user = await User.findById(req.user._id)
         .select("+password");
        const {oldPassword, newPassword} = req.body;


        const isMatch = await bcrypt.compare(oldPassword,user.password);
        if(!isMatch){
            return res.status(400).json({message:"Old password is incorrect"});
        }

        if(!newPassword || newPassword.length < 6){
            return res.status(400).json({message:"New password must be at least 6 characters long"});
        }

        user.password = newPassword;
        await user.save();

        res.status(200).json({message:"Password changed successfully"});

    }
    catch(err){
        res.status(500).json({message:"Server error"})
    }
})

router.patch(
  "/photo",
  authVerify,
  upload.single("photo"),
  async (req, res) => {
    try {
      const result = await uploadToCloudinary(
        req.file.buffer
      );

      req.user.photoUrl = result.secure_url;

      await req.user.save();

      res.status(200).json({
        message: "Photo updated successfully",
        photoUrl: result.secure_url,
      });

    } catch (err) {
      res.status(500).json({
        message: err.message,
      });
    }
  }
);

export default router;