import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import { genrateAccessToken } from "./api/api";

const ProtectRoute = ({ children }) => {

    const dispatch = useDispatch();
    const accessToken = useSelector(
        (state) => state.userReducer.accessToken
    );

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const checkToken = async () => {
            if (!accessToken) {
                await genrateAccessToken(dispatch);
            }

            setLoading(false);
        };

        checkToken();

    }, [dispatch]);

    if (loading) return <p>Loading...</p>;

    if (!accessToken) {
        return <Navigate to="/auth" replace />;
    }

    return children || <Outlet />;
};

export default ProtectRoute;