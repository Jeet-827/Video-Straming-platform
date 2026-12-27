import { createSlice } from "@reduxjs/toolkit";


const initialState = {
    userData:[],
    accessToken:""
}

const userSclice = createSlice({
    name:'user',
    initialState:initialState,
    reducers:{
        setUserData:(state,action)=>{
            state.userData = action.payload
        },
          setToken:(state,action)=>{
            state.accessToken = action.payload
        }

    }
})


export const {setToken,setUserData} = userSclice.actions
export default userSclice.reducer
