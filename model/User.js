import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const UserSchema = new mongoose.Schema({
    firstName:{
        type : String,
        required : true,
        minLength : 2,
        maxLength : 50

    },
    lastName:{
        type : String,
    },
    email:{
        type : String,
        lowercase : true,
        required : true,
        unique : true,
        trim : true,
        validate(value){
            if(!validator.isEmail(value)){
                throw new Error("Invalid email address")
            }
        }
    },
    password:{
        type : String,
        select: false,
        required : true,
        minLength : 6,
        validate(value){
            if(!validator.isStrongPassword(value)){
                throw new Error("Password must be at least 6 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one symbol.")
            }
        }
    },
    age:{
        type : Number,
        
        min : 18,
        max : 100
    },
    gender:{
        type : String,
        
        enum:{
            values:["Male","Female","Other"], 
            message:"Invalid gender"}
    },
    skills:{
        type : [String],
    },
  photoUrl: {
   type: String,

   default: function () {

      return this.gender === "Male"

         ? "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"

         : "https://cdn-icons-png.flaticon.com/512/6997/6997662.png";
   },
   
},
about:{
    type : String,
    maxLength : 500,
    default:"Building projects and meeting interesting people."

   }
    

},
{
    timestamps : true
})

UserSchema.pre("save",async function(){
    const user = this;

    if(user.isModified("password")){
        user.password = await bcrypt.hash(user.password,10)
    }
});

UserSchema.methods.getJWT = function(){

    const user = this;
    const token = jwt.sign({id:user._id},process.env.JWT_SECRET,
        {expiresIn:"7d"}
    )
    return token;

}

const User = mongoose.model("User",UserSchema);

export default User;