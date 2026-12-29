
import React, { memo, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getMychannleVideo } from '../api/api'

const MyChannleVideo = () => {

    const [activeTab, setActiveTab] = useState('VIDEOS')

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
        <div className="w-full h-auto min-h-0 bg-white">

            {/* Tabs */}
            <div className="flex gap-8 px-5 border-b border-gray-200">

                {['VIDEOS', 'ABOUT', 'COMMUNITY'].map((tab) => (

                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`py-5 font-semibold text-sm border-b-2 ${activeTab === tab
                            ? 'text-orange-600 border-orange-600'
                            : 'text-gray-500 border-transparent'
                            }`}
                    >
                        {tab}
                    </button>

                ))}

            </div>


            {/* Videos */}
            {activeTab === 'VIDEOS' && (

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 p-5 content-start">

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

            )}


            {/* About */}
            {activeTab === 'ABOUT' && (
                <div className="p-8">
                    <h2 className="text-xl font-semibold">About Channel</h2>
                    <p className="text-gray-500 mt-3">
                        {ChannleData?.description || 'No channel description available.'}
                    </p>
                </div>
            )}


            {/* Community */}
            {activeTab === 'COMMUNITY' && (
                <div className="p-8 text-center">
                    <h2 className="text-xl font-semibold">Community</h2>
                    <p className="text-gray-500 mt-2">
                        Community posts will appear here.
                    </p>
                </div>
            )}

        </div>
    )
}

export default memo(MyChannleVideo)
