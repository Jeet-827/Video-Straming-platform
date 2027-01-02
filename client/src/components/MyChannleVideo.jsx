
import React, { memo, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getMychannleVideo } from '../api/api'

const MyChannleVideo = () => {

    const ChannleData = useSelector((state) => state.channleReducer.ChannleData)
    const channel_id = ChannleData?.id

    const accessToken = useSelector((state) => state.userReducer.accessToken)

    const myChannleVideos = useSelector((state) => state.channleReducer.MyChanleVideos)

    const dispatch = useDispatch()

    useEffect(() => {
        if (!accessToken || !channel_id) return

        getMychannleVideo(accessToken, dispatch, channel_id)

    }, [accessToken, channel_id, dispatch])


    return (
        <div className="w-full h-auto min-h-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 content-start">

                {myChannleVideos?.length > 0 ? (

                    myChannleVideos.map((video) => (

                        <div key={video.id} className="cursor-pointer min-w-0">

                            <div className="relative">

                                <img
                                    src={video.thumbnail}
                                    alt={video.title}
                                    className="w-full aspect-video object-cover rounded-lg"
                                />

                                <span className="absolute bottom-2 right-2 bg-black text-white text-xs px-2 py-1 rounded">
                                    {Math.floor(video.duration / 60)}:
                                    {String(video.duration % 60).padStart(2, '0')}
                                </span>

                            </div>

                            <h3 className="font-semibold text-gray-800 mt-3 line-clamp-1">
                                {video.title}
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                {video.views_count} views
                                {' • '}
                                {new Date(video.created_at).toLocaleDateString()}
                            </p>

                            <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                                {video.description}
                            </p>

                        </div>

                    ))

                ) : (

                    <div className="col-span-full text-center py-16">
                        <h3 className="text-lg font-semibold text-gray-700">
                            No videos uploaded yet
                        </h3>

                        <p className="text-sm text-gray-500 mt-2">
                            Your uploaded videos will appear here.
                        </p>
                    </div>

                )}

            </div>
        </div>
    )
}

export default memo(MyChannleVideo)
