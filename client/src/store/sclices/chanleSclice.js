import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    ChannleData: null,
    MyChanleVideos: []
}


const channelSclice = createSlice({
    name: 'channle',
    initialState,
    reducers: {
        setChannle: (state, action) => {
            state.ChannleData = action.payload
        },
        setChnaleVideo: (state, action) => {
            state.MyChanleVideos = action.payload
        }
    }
})


export const { setChannle, setChnaleVideo } = channelSclice.actions
export default channelSclice.reducer