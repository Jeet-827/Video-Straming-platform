import { configureStore } from '@reduxjs/toolkit'
import userReducer from './sclices/userSclice'
import channleReducer from './sclices/chanleSclice'
const store = configureStore({
    reducer: {
        userReducer,
        channleReducer
    }
})

export default store