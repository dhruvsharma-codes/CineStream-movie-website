import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { getReviews, postReview } from '../services/advancedApi.js';

export default function ReviewsPanel({ movie }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');

  useEffect(() => {
    getReviews(movie.id).then((data) => setReviews(data.reviews || []));
  }, [movie.id]);

  const submitReview = async (event) => {
    event.preventDefault();
    if (!text.trim()) return;

    const data = await postReview(movie.id, {
      rating,
      text,
      userName: user?.name || 'Viewer',
    });
    setReviews((current) => [data.review, ...current]);
    setText('');
  };

  return (
    <section className="rounded border border-white/10 bg-black/35 p-4">
      <h2 className="mb-3 text-lg font-black">Ratings & Reviews</h2>
      <form onSubmit={submitReview} className="mb-4 space-y-3">
        <div className="flex items-center gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <button key={index} type="button" onClick={() => setRating(index + 1)} className="text-amber-300">
              <Star size={19} fill={index < rating ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={3}
          placeholder="Write a review"
          className="w-full rounded bg-white/10 p-3 text-sm outline-none placeholder:text-white/35"
        />
        <button className="rounded bg-white px-4 py-2 text-sm font-bold text-black hover:bg-white/80">
          Submit Review
        </button>
      </form>
      <div className="space-y-3">
        {reviews.slice(0, 5).map((review) => (
          <article key={review.id} className="rounded bg-white/[0.05] p-3">
            <div className="mb-1 flex items-center justify-between gap-3">
              <p className="font-bold">{review.userName}</p>
              <p className="text-sm text-amber-300">{review.rating}/5</p>
            </div>
            <p className="text-sm text-white/68">{review.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
