import axios from 'axios'
import { setToken } from '../store/sclices/userSclice.js'
import { setChannle, setChnaleVideo } from '../store/sclices/chanleSclice.js'

export const genrateAccessToken = async (dispatch) => {
    try {
        const res = await axios.get(
            `${import.meta.env.VITE_BACKEND_URI}/token/accesstoken`,
            { withCredentials: true }
        )

        dispatch(setToken(res.data.accessToken))

        return res.data.accessToken

    } catch (error) {
        dispatch(setToken(null))
        return null
    }
}

export const GetChannleData = async (accessToken, dispatch) => {
    if (!accessToken) return null

    try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URI}/channle/mychannle`, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        })

        return dispatch(setChannle(res.data.channleData))

    } catch (error) {
        dispatch(setChannle(null))
        console.log("Channel Error:", error)
    }
}

export const getMychannleVideo = async (accessToken, dispatch, channel_id) => {
    try {
        if (!accessToken || !channel_id) return null
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URI}/channle/myvideos/${channel_id}`, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        })
        dispatch(setChnaleVideo(res.data.videos))
    } catch (error) {
        dispatch(setChnaleVideo([]))
        console.log("Channel Videos Error:", error)
    }
}