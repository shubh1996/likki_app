import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, MessageSquare, Star } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Feedback() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error('Please write your feedback');
      return;
    }

    const subject = encodeURIComponent(`Feedback from ${name || 'Customer'}${rating ? ` - ${rating}★` : ''}`);
    const body = encodeURIComponent(
      `Name: ${name || 'Not provided'}\nEmail: ${email || 'Not provided'}\nRating: ${rating ? `${rating}/5` : 'Not rated'}\n\nFeedback:\n${message}`
    );

    window.location.href = `mailto:contact@likki.app?subject=${subject}&body=${body}`;
    toast.success('Opening your email client...');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-sage-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-sage-100 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-sage-50 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-forest-600" />
            </button>
            <div>
              <h1 className="text-xl font-serif font-bold text-forest-800">Share Your Feedback</h1>
              <p className="text-sm text-forest-500">We'd love to hear from you</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-6 sm:p-8">
          {/* Intro */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-sage-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-8 h-8 text-sage-600" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-forest-800 mb-2">
              Your Voice Matters
            </h2>
            <p className="text-forest-600 max-w-md mx-auto">
              Help us grow and bloom better. Your feedback shapes our journey toward sustainable beauty.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-forest-700 mb-3">
                How would you rate your experience?
              </label>
              <div className="flex gap-2 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-10 h-10 transition-colors ${
                        star <= (hoveredRating || rating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-sage-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <p className="text-center text-sm text-forest-500 mt-2">
                  {rating === 5 ? 'Amazing!' : rating === 4 ? 'Great!' : rating === 3 ? 'Good' : rating === 2 ? 'Needs improvement' : 'Sorry to hear that'}
                </p>
              )}
            </div>

            {/* Name & Email */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1">Name (Optional)</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-3 bg-sage-50 border border-sage-200 rounded-xl focus:ring-2 focus:ring-sage-200 focus:border-sage-300 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full px-4 py-3 bg-sage-50 border border-sage-200 rounded-xl focus:ring-2 focus:ring-sage-200 focus:border-sage-300 outline-none text-sm"
                />
              </div>
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-forest-700 mb-1">Your Feedback *</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your experience — what you loved, what we can improve..."
                required
                rows={5}
                maxLength={1000}
                className="w-full px-4 py-3 bg-sage-50 border border-sage-200 rounded-xl focus:ring-2 focus:ring-sage-200 focus:border-sage-300 outline-none text-sm resize-none"
              />
              <p className="text-xs text-sage-500 mt-1 text-right">{message.length}/1000</p>
            </div>

            <button
              type="submit"
              className="w-full bg-sage-600 hover:bg-sage-700 text-white font-medium py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              Send Feedback
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
