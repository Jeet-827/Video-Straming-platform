import {configureStore} from '@reduxjs/toolkit'
import userReducer from './sclices/userSclice'

const store = configureStore({
    reducer:{
        userReducer
    }
})

export default store