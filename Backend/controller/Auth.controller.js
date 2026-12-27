
import pool from "../config/Postgresh.config.js";
import bcrypt from "bcrypt";
import {
  generateAccessToken,
  generateRefreshToken
} from "../utils/token.js";

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }


    const hashedPassword = await bcrypt.hash(password, 12);

  
    const result = await pool.query(
      `INSERT INTO users (username, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, profile, banner`,
      [username, email, hashedPassword]
    );

    const user = result.rows[0];
    let channel = null;

    if (user) {
      const createChannel = await pool.query(
        `INSERT INTO channel (user_id, channel_name)
         VALUES ($1, $2)
         RETURNING *`,
        [user.id, username]
      );
      channel = createChannel.rows[0];
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 60 * 60 * 1000,
      path: "/"
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      accessToken,
      user,
   
    });

  } catch (error) {
    console.error("Register Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

  
    const result = await pool.query(
      `SELECT *
       FROM users
       WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const user = result.rows[0];

 
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

 
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);


    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 60 * 60 * 1000,
      path: "/"
    });

  
    const { password: _, ...userData } = user;


    return res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken,
      user: userData
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};