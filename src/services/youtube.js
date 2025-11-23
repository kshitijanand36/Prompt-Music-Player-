export const searchVideo = async (query, apiKey) => {
    if (!apiKey) {
        console.error("YouTube API Key is missing");
        return null;
    }

    try {
        const response = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=1&q=${encodeURIComponent(query)}&type=video&key=${apiKey}`);
        const data = await response.json();

        if (data.items && data.items.length > 0) {
            return data.items[0].id.videoId;
        }
        return null;
    } catch (error) {
        console.error("Error searching YouTube:", error);
        return null;
    }
};
