import { Router } from 'express'
import { getMychannle } from '../controller/GetMyChanle.controller.js'


const ChannelRoute = Router()

ChannelRoute.get('/mychannle', getMychannle)

export default ChannelRoute


