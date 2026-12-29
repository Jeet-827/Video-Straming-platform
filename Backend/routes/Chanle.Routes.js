import { Router } from 'express'
import { getMychannle, getMyvideos } from '../controller/GetMyChanle.controller.js'

import { verifyToken } from '../Middleware/Auth.middleware.js'
const ChannelRoute = Router()

ChannelRoute.get('/mychannle', verifyToken, getMychannle)
ChannelRoute.get('/myvideos/:channel_id', verifyToken, getMyvideos)

export default ChannelRoute


