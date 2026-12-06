import {GetAuthForUplaod} from '../controller/ImageKIt.Auth.controller.js'
import { verifyToken } from '../Middleware/Auth.middleware.js'
import { Router } from 'express'

const UploadRoute = Router()

UploadRoute.get('/uploadauth',GetAuthForUplaod)

export default UploadRoute
