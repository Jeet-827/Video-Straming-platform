import pool from "../config/Postgresh.config.js";

export const getVideos = async (req, res) => {
  try {
    const { cursorDate, cursorId } = req.query;
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

    if ((cursorDate && !cursorId) || (!cursorDate && cursorId)) {
      return res.status(400).json({
        success: false,
        message: "Both cursorDate and cursorId are required for pagination",
      });
    }

    let result;

    if (!cursorDate && !cursorId) {
      result = await pool.query(
        `SELECT *
         FROM videos
         ORDER BY created_at DESC, id DESC
         LIMIT $1`,
        [limit + 1]
      );
    } else {
    
      result = await pool.query(
        `SELECT *
         FROM videos
         WHERE (created_at, id) < ($1::timestamptz, $2::uuid)
         ORDER BY created_at DESC, id DESC
         LIMIT $3`,
        [cursorDate, cursorId, limit + 1]
      );
    }

    const hasMore = result.rows.length > limit;
    const videos = hasMore ? result.rows.slice(0, limit) : result.rows;
    const lastVideo = videos[videos.length - 1];

    return res.status(200).json({
      success: true,
      data: videos,
      hasMore,
      nextCursor:
        hasMore && lastVideo
          ? {
              cursorDate: lastVideo.created_at,
              cursorId: lastVideo.id,
            }
          : null,
    });
  } catch (error) {
    console.error("Get Videos Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
