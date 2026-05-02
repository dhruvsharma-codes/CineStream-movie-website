import { Bot, Send, X } from 'lucide-react';
import { useState } from 'react';
import { useMovies } from '../context/MovieContext.jsx';
import { askChatbot } from '../services/advancedApi.js';

export default function AiChatbot() {
  const { movies, setSelectedMovie } = useMovies();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('Suggest me thriller movies');
  const [conversation, setConversation] = useState([
    { role: 'assistant', text: 'Ask me for moods, genres, or smart picks.' },
  ]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (event) => {
    event.preventDefault();
    if (!message.trim()) return;

    const userText = message.trim();
    setConversation((current) => [...current, { role: 'user', text: userText }]);
    setMessage('');
    setLoading(true);

    const response = await askChatbot({ message: userText, catalog: movies });
    setConversation((current) => [...current, { role: 'assistant', text: response.reply }]);
    setSuggestions(response.movies || []);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded border border-white/10 bg-panel shadow-glow">
          <div className="flex items-center justify-between border-b border-white/10 p-4">
            <div className="flex items-center gap-2 font-black">
              <Bot size={20} className="text-brand" /> Cine AI
            </div>
            <button onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10">
              <X size={17} />
            </button>
          </div>
          <div className="max-h-72 space-y-3 overflow-y-auto p-4">
            {conversation.map((item, index) => (
              <div
                key={`${item.role}-${index}`}
                className={`rounded p-3 text-sm ${
                  item.role === 'user' ? 'ml-8 bg-brand text-white' : 'mr-8 bg-white/10 text-white/80'
                }`}
              >
                {item.text}
              </div>
            ))}
            {loading && <p className="text-sm text-white/50">Thinking...</p>}
            {!!suggestions.length && (
              <div className="space-y-2">
                {suggestions.slice(0, 4).map((movie) => (
                  <button
                    key={movie.id}
                    onClick={() => setSelectedMovie(movie)}
                    className="flex w-full items-center gap-3 rounded bg-white/[0.05] p-2 text-left hover:bg-white/10"
                  >
                    <img src={movie.poster} alt="" className="h-14 w-10 rounded object-cover" />
                    <span>
                      <span className="block text-sm font-bold">{movie.title}</span>
                      <span className="text-xs text-white/45">{movie.genres?.join(', ')}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <form onSubmit={sendMessage} className="flex gap-2 border-t border-white/10 p-3">
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="min-w-0 flex-1 rounded bg-black/40 px-3 text-sm outline-none"
              placeholder="Suggest me funny action movies"
            />
            <button className="grid h-10 w-10 place-items-center rounded bg-brand">
              <Send size={17} />
            </button>
          </form>
        </div>
      )}
      <button
        onClick={() => setOpen((current) => !current)}
        className="grid h-14 w-14 place-items-center rounded-full bg-brand shadow-glow hover:bg-red-700"
        aria-label="Open AI chatbot"
      >
        <Bot size={24} />
      </button>
    </div>
  );
}
