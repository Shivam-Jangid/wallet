
import jwt, { JwtPayload } from "jsonwebtoken";
import dotenv from "dotenv";
import { NextFunction, Request, Response } from "express";

dotenv.config();
const JWT_SECRET = process.env.JWT_PASS||"jwtSecretForShivam";

interface decodedType extends JwtPayload {
    id:string
}
interface newRequest extends Request {
    userId?:string
}
export function userMiddleware (req:newRequest,res:Response, next:NextFunction){
    const header = req.headers['authorization'];
    if(!header){
        return res.status(404).json({
            msg:"Header not found"
        })
    }
    const decoded = jwt.verify(header as string, JWT_SECRET) as decodedType;
    if(decoded && decoded.id){
        req.userId = decoded.id;
        next();
    }
    else{
        return res.status(403).json({
            message:"Invalid token"
        })
    }
}