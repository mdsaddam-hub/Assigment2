import bcrypt from "bcryptjs";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { pool } from "../../db/index.js";
import config from "../../config/index.js";
import type { ICreateUser } from "./auth.type.js";

const createUserIntoDB = async (payload:ICreateUser) => {
  const { name, email, password, role } = payload;
  const hashPassword = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `
  INSERT INTO users (name,email,password,role) VALUES
  ($1,$2,$3,$4) RETURNING * 
    `,
    [name, email, hashPassword, role],
  );
 
  delete result.rows[0].password;
  return result;
};

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {

  const { email, password } = payload;

  const user = await pool.query(
    `
    SELECT * FROM users WHERE email=$1    
        `,
    [email],
  );
   //  console.log(user.rows[0]);
     
  if (user.rowCount === 0) {
     const error = new Error("Invalid email or password");
     (error as any).statusCode = 401;
    throw error;
  }
   
    const matchPassword = await bcrypt.compare(password, user.rows[0].password);

   if (! matchPassword) {
      const error = new Error("Invalid email or password");
     (error as any).statusCode = 401;
    throw error;
  }
  

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const Token = jwt.sign(jwtPayload, config.jwt_secret , {
    expiresIn: "1h",
  });

   const RefreshToken = jwt.sign(jwtPayload, config.jwt_refresh_secret, {
    expiresIn: "7d",
  });


   return { Token, RefreshToken, user: user.rows[0].id, name: user.rows[0].name,
               email: user.rows[0].email, role: user.rows[0].role };
};

const generateAccessToken = async (token : string)=>{
    if(!token){
    throw new Error("Unauthorized! Token not found");
  }

  const decode = jwt.verify(token as string, config.jwt_refresh_secret) as JwtPayload;
  
  const user = await pool.query(
    `
    SELECT * FROM users WHERE id=$1    
        `,
    [decode.id],
  );
  if (user.rowCount === 0) {
    throw new Error("User not found");
  };

    const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const Token = jwt.sign(jwtPayload, config.jwt_secret , {
    expiresIn: "1h",
  });
return { accesToken:Token};
};

export const authService = {
  createUserIntoDB,
  loginUserIntoDB,
  generateAccessToken,

};