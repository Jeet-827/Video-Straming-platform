import {getVideos} from '../controller/GetVideoS.controller.js'
import { Router } from 'express'

const VideoRoute = Router()

VideoRoute.get('/getvideos', getVideos)

export default VideoRoute