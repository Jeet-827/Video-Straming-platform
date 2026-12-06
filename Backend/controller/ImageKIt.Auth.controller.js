import imagekit from "../config/imagekit.config.js";

export const GetAuthForUplaod = (req,res)=>{
    try {
        
        const getAuth = imagekit.getAuthenticationParameters() 

        res.status(201).json({message:"the authenticated",...getAuth,publicKey:process.env.PUBLICKKEY})

    } catch (error) {
     res.status(501).json({message:error})   
    }
} 