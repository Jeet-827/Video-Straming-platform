import {GetAuthForUplaod} from '../controller/ImageKIt.Auth.controller.js'
import { createVideo } from '../controller/Video.controller.js'
import { verifyToken } from '../Middleware/Auth.middleware.js'
import { Router } from 'express'
const UploadRoute = Router()

UploadRoute.get('/uploadauth',GetAuthForUplaod)
UploadRoute.post('/create', createVideo)


export default UploadRoute
