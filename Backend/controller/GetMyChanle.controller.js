import pool from "../config/Postgresh.config.js";

export const getMychannle = async (req, res) => {
    try {
        const userId = req.user.id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. Please log in."
            });
        }

        const myChannel = await pool.query(
            "SELECT * FROM channel WHERE user_id = $1",
            [userId]
        );

        if (myChannel.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Channel not found. Please log in."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Channel data fetched successfully",
            channleData: myChannel.rows[0]
        });
    } catch (error) {
        console.error("Get My Channel Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};


export const getMyvideos = async (req, res) => {
    try {
        const channel_id = req.params.channel_id;


        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const offset = (page - 1) * limit;


        const totalVideos = await pool.query(
            'SELECT COUNT(*) FROM videos WHERE channel_id = $1',
            [channel_id]
        );

        const total = Number(totalVideos.rows[0].count);


        const Videos = await pool.query(
            `SELECT * FROM videos 
             WHERE channel_id = $1 
             ORDER BY created_at DESC
             LIMIT $2 OFFSET $3`,
            [channel_id, limit, offset]
        );

        return res.status(200).json({
            success: true,
            message: "Videos fetched successfully",
            videos: Videos.rows,
            pagination: {
                page,
                limit,
                totalVideos: total,
                totalPages: Math.ceil(total / limit),
                hasNextPage: page < Math.ceil(total / limit),
                hasPrevPage: page > 1
            }
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
