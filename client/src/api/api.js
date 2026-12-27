import axios from 'axios'
import { setToken } from '../store/sclices/userSclice.js'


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

export const genrateRefreshToken = async () => {
    try {
        const res = await axios.get(
            `${import.meta.env.VITE_BACKEND_URI}/token/refreshtoken`,
            { withCredentials: true }
        );

        return true;

    } catch (error) {
        console.log(error);
        return false;
    }
};