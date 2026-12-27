import pool from "../config/Postgresh.config.js";


export const getMychannle = async (req,res)=>{
    try {
        const userId = req.param.id

        const Mychannle = await pool.query(`select * from channle where userId = $1`,[userId])
        if(Mychannle.rows.length === 0){
            return res.status(404).json({message:"channle not Found Plase Login.."})
        }
        return res.status(201).json({message:"channle Data is Heare",channleData:Mychannle.rows[0]})


    } catch (error) {
        return res.status(501).json({message:"Somthing Wrong..",Error:error.message})
    }
}

