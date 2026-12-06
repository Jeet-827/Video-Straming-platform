import express from "express";

import {
  register,
  login
} from "../controller/Auth.contoller.js";

const Authrouter = express.Router();

Authrouter.post("/register", register);
Authrouter.post("/login", login);

export default Authrouter;