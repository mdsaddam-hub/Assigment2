import { pool } from "../../db/index.js";
//import type { IUser } from "./user.interface";
import bcrypt from "bcryptjs";
const createUserIntoDB = async (payload: any) => {
  //   console.log(req.body);
  const { name, email, password, role } = payload;
  //   console.log(password);

  const hashPassword = await bcrypt.hash(password, 10);
  // console.log(hashPassword);

  const result = await pool.query(
    `
  INSERT INTO users (name,email,password,COALESCE(role,'organizer')) VALUES
  ($1,$2,$3,$4) RETURNING * 
    `,
    [name, email, hashPassword, role],
  );
  // console.log(result); 
  delete result.rows[0].password;
  return result;
};

// for test code //

const getAllUsersFromDB = async () => {
  const result = await pool.query(`
    SELECT * FROM users  
      `);
  return result;
};

// for test code //



export const userService = {
  createUserIntoDB,
  getAllUsersFromDB,
};