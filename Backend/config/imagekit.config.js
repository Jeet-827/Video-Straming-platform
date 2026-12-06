import ImageKit from "imagekit";
import dotenv from 'dotenv'

dotenv.config()
const imagekit = new ImageKit({
    publicKey:process.env.PUBLICKKEY,
    privateKey:process.env.PRIVATEKEY,
    urlEndpoint:process.env.URLENDPOINT
})


export default imagekit