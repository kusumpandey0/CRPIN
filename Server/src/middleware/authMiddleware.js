
//auth middleware that verifies the token and protects the routes based on role
const jwt=require("jsonwebtoken");
const resFunction = require("../utils/responseHelper");
const auth =()=>{

    return (req,res,next)=>{
const token =req.cookies.token;
        if(!token){
           return resFunction(res,400,"Authorization token is required",null,null,"Authorization token is required");
        }
        try{
            const decodedToken=jwt.verify(token,process.env.JWT_SECRET_KEY);
            req.user=decodedToken;
             next();

        }
        catch(error){
            return resFunction(res,401,"Invalid Token",null,null,error.name === "JsonWebTokenError" ? "Invalid token" : "Authorization failed");
           
            
        }
    }
}


module.exports=auth