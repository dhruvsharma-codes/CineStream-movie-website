import { MessageCircle, UsersRound } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext.jsx';

const socketUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace('/api/v1', '');

export default function WatchPartyPanel({ movie, videoRef }) {
  const { user } = useAuth();
  const [roomId, setRoomId] = useState(`room-${movie.id}`);
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const socket = useMemo(() => io(socketUrl, { autoConnect: false }), []);

  useEffect(() => {
    socket.on('watch-party:chat', (chatMessage) => setMessages((current) => [...current, chatMessage]));
    socket.on('watch-party:system', (text) =>
      setMessages((current) => [...current, { id: crypto.randomUUID(), userName: 'System', text }]),
    );
    socket.on('watch-party:sync', (state) => {
      const video = videoRef.current;
      if (!video) return;
      if (Math.abs(video.currentTime - state.currentTime) > 1.5) video.currentTime = state.currentTime;
      if (state.playing) video.play().catch(() => {});
      else video.pause();
    });

    return () => {
      socket.off();
      socket.disconnect();
    };
  }, [socket, videoRef]);

  const joinRoom = () => {
    socket.connect();
    socket.emit('watch-party:join', { roomId, userName: user?.name || 'Viewer' });
    setJoined(true);
  };

  const syncPlayback = () => {
    const video = videoRef.current;
    if (!video || !joined) return;
    socket.emit('watch-party:sync', {
      roomId,
      state: {
        currentTime: video.currentTime,
        playing: !video.paused,
      },
    });
  };

  const sendMessage = (event) => {
    event.preventDefault();
    if (!message.trim() || !joined) return;
    socket.emit('watch-party:chat', {
      roomId,
      message: {
        userName: user?.name || 'Viewer',
        text: message.trim(),
      },
    });
    setMessage('');
  };

  return (
    <section className="rounded border border-white/10 bg-black/45 p-4">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-black">
        <UsersRound size={20} /> Watch Party
      </h2>
      <div className="mb-3 flex gap-2">
        <input
          value={roomId}
          onChange={(event) => setRoomId(event.target.value)}
          className="min-w-0 flex-1 rounded bg-white/10 px-3 text-sm outline-none"
        />
        <button onClick={joinRoom} className="rounded bg-brand px-4 text-sm font-bold">
          {joined ? 'Joined' : 'Join'}
        </button>
      </div>
      <button onClick={syncPlayback} className="mb-3 rounded bg-white/10 px-3 py-2 text-sm font-bold hover:bg-white/18">
        Sync Playback
      </button>
      <div className="mb-3 h-40 overflow-y-auto rounded bg-black/35 p-3">
        {messages.map((item) => (
          <p key={item.id} className="mb-2 text-sm text-white/72">
            <span className="font-bold text-white">{item.userName}:</span> {item.text}
          </p>
        ))}
      </div>
      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Live chat"
          className="min-w-0 flex-1 rounded bg-white/10 px-3 text-sm outline-none"
        />
        <button className="grid h-10 w-10 place-items-center rounded bg-white text-black">
          <MessageCircle size={17} />
        </button>
      </form>
    </section>
  );
}
