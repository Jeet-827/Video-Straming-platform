import pool from "../config/Postgresh.config.js";

export const createVideo = async (req, res) => {
    try {
        const {
            channel_id,
            title,
            description = "",
            thumbnail = "",
            video_url,
            duration = 0,
            visibility = "public"
        } = req.body;

        if (!channel_id || !title || !video_url) {
            return res.status(400).json({
                success: false,
                message: "Channel ID, title and video URL are required"
            });
        }


        const channel = await pool.query(
            "SELECT id, user_id FROM channel WHERE id = $1",
            [channel_id]
        );

        if (channel.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Channel not found"
            });
        }

        if (req.user?.id && channel.rows[0].user_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to upload to this channel"
            });
        }


        const cleanUrl = video_url.trim().replace(/\/+$/, "");
        const hlsVideoUrl = cleanUrl.includes("/ik-master.m3u8")
            ? cleanUrl
            : `${cleanUrl}/ik-master.m3u8?tr=sr-360_480_720_1080`;

        const result = await pool.query(
            `INSERT INTO videos 
            (channel_id, title, description, thumbnail, video_url, duration, visibility)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [
                channel_id,
                title,
                description,
                thumbnail,
                hlsVideoUrl,
                Number(duration) || 0,
                visibility
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Video created successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Create Video Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

