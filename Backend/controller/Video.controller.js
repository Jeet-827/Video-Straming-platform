import pool from "../config/Postgresh.config.js";

export const createVideo = async (req, res) => {
    try {
        const {
            channel_id,
            title,
            description,
            thumbnail,
            video_url
        } = req.body;

     
        if (!channel_id || !title || !video_url) {
            return res.status(400).json({
                success: false,
                message: "Channel ID, title and video URL are required"
            });
        }

    
        const channel = await pool.query(
            'SELECT id FROM channels WHERE id = $1',
            [channel_id]
        );

        if (channel.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Channel does not exist"
            });
        }


        const insertData = await pool.query(
            `INSERT INTO videos 
            (channel_id, title, description, thumbnail, video_url)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [channel_id, title, description, thumbnail, video_url]
        );

        return res.status(201).json({
            success: true,
            message: "Video created successfully",
            data: insertData.rows[0]
        });

    } catch (error) {
        console.error("Create Video Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};