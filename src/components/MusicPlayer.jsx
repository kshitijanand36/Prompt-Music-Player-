import React from 'react';
import YouTube from 'react-youtube';

const MusicPlayer = ({ videoId }) => {
    const opts = {
        height: '390',
        width: '640',
        playerVars: {
            autoplay: 1,
        },
    };

    const onReady = (event) => {
        // access to player in all event handlers via event.target
        event.target.pauseVideo();
    };

    if (!videoId) {
        return <div className="player-placeholder">Music will play here</div>;
    }

    return <YouTube videoId={videoId} opts={opts} onReady={onReady} />;
};

export default MusicPlayer;
