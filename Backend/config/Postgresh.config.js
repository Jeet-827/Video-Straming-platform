import "dotenv/config";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DBURI,
  ssl: { rejectUnauthorized: false },
});


export const connect = async () => {
  try {
    await pool.query("select 1");
    console.log("Postgresh is connected...");
  } catch (error) {
    console.log(error);
  }
};

export default pool
