import React, { useState } from 'react';
import ChatInterface from './components/ChatInterface';
import MusicPlayer from './components/MusicPlayer';
import { getMusicIntent } from './services/gemini';
import { searchVideo } from './services/youtube';
import './index.css';

function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I can play music for you. Just tell me what you want to hear.' }
  ]);
  const [currentVideoId, setCurrentVideoId] = useState(null);
  const [apiKey, setApiKey] = useState(import.meta.env.VITE_GEMINI_API_KEY || '');
  const [youtubeApiKey, setYoutubeApiKey] = useState(import.meta.env.VITE_YOUTUBE_API_KEY || '');

  const handleSendMessage = async (text) => {
    const newMessages = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);

    if (!apiKey) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Please enter your Gemini API Key first.' }]);
      return;
    }

    try {
      console.log("Sending request to Gemini with text:", text);
      const intent = await getMusicIntent(text, apiKey);
      console.log("Received intent:", intent);
      if (intent) {
        let searchQuery = intent.query;
        if (!searchQuery && intent.song && intent.artist) {
          searchQuery = `${intent.song} ${intent.artist}`;
        } else if (!searchQuery && intent.song) {
          searchQuery = intent.song;
        }

        if (searchQuery) {
          setMessages(prev => [...prev, { role: 'assistant', content: `Playing: ${searchQuery}` }]);
          const videoId = await searchVideo(searchQuery, youtubeApiKey);
          if (videoId) {
            setCurrentVideoId(videoId);
          } else {
            setMessages(prev => [...prev, { role: 'assistant', content: 'Could not find a video for that.' }]);
          }
        } else {
          setMessages(prev => [...prev, { role: 'assistant', content: "I didn't catch a song name. Try saying 'Play [song name]'." }]);
        }
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I couldn't understand that." }]);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${error.message}` }]);
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>Music GPT</h1>
        <div className="api-keys">
          {!apiKey && (
            <input
              type="password"
              placeholder="Enter Gemini API Key"
              onChange={(e) => setApiKey(e.target.value)}
            />
          )}
          {!youtubeApiKey && (
            <input
              type="password"
              placeholder="Enter YouTube API Key"
              onChange={(e) => setYoutubeApiKey(e.target.value)}
            />
          )}
        </div>
      </header>
      <main>
        <MusicPlayer videoId={currentVideoId} />
        <ChatInterface onSendMessage={handleSendMessage} messages={messages} />
      </main>
    </div>
  );
}

export default App;
