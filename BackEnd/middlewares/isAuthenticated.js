const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");


dotenv.config();

const isAuthenticated = async (req,res,next) => {
    try{
        const token = req.cookies.token;
        if(!token){
            return res.status(401).json({
                message:"User not Authenticated",
                success:false
            })
        }

        const decode = await jwt.verify(token, process.env.SECRET_KEY);
        if(!decode){
            return res.status(401).json({
                message:"Invalid token",
                success:false
            })
        }
        req.id=decode.userId;
        next();
    }
    catch (err) {
        res.status(401).json({
            success: false,
            message: "Invalid token"
        });
    }
    
}

module.exports = isAuthenticated;
