import {Pool} from 'pg'


const pool = new Pool({
    connectionString:process.env.DBURI
})


export const connect = async()=>{
    try {
        await pool.connect()
        console.log("Postgresh is connected...")
    } catch (error) {
        console.log(error)
        
    }
}

export default pool
