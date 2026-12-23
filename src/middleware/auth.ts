import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/index.js";
import { pool } from "../db/index.js";
import type { Role } from "../index.js";

 const auth = (...roles: Role[])=>{
    return async (req :Request,res :Response,next :NextFunction)=>{
     try{
       // console.log(req.headers.authorization);
       //const token = req.headers.authorization ;

 const authHeader = req.headers.authorization;

 const token = authHeader?.split(" ")[1];
    if(!token){
        return res.status(401).json({
        success: false,
        message: "Unauthorized! Token not found",
        });
    }
  const decode = jwt.verify(token as string, config.jwt_secret) as JwtPayload;
  
  const user = await pool.query(
    `
    SELECT * FROM users WHERE id=$1    
        `,
    [decode.id],
    
  );
  if (user.rowCount === 0) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  };

  if(roles.length && ! roles.includes(user.rows[0].role)){
    return res.status(401).json({
      success: false,
      message: "Unauthorized! Token not found",
    });

  }

  req.user = decode;
  next();

     }
    catch (error) {
        // console.log(error);
  return res.status(401).json({
    success: false,
    message: "Authentication failed",
   
  });
}

     }
     
 };
 export default auth;


