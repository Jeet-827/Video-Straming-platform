import { Router } from 'express'
import {  getNewAccessToken } from '../controller/GetNewToken.controller.js'
const TokenRoute = Router()

TokenRoute.get('/accesstoken', getNewAccessToken)


export default TokenRoute