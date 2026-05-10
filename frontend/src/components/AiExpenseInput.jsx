import { useState } from 'react';
import { toast } from 'sonner';
import { extractExpense } from '../api/aiApi.js';

export default function AiExpenseInput({ onExtracted }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      const result = await extractExpense(text.trim());
      onExtracted?.(result, text.trim());
      toast.success('הטופס מולא לפי הטקסט — בדוק ושמור');
      setText('');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'שגיאה בעיבוד הטקסט');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-lg font-semibold mb-1">מילוי טופס עם AI</h2>
      <p className="text-sm text-gray-500 mb-3">
        כתוב משפט בעברית ונמלא את הטופס. שמירה תמיד דרך הטופס למטה.
      </p>
      <form onSubmit={handleSubmit} className="space-y-2">
        <textarea
          className="input"
          rows={2}
          placeholder="לדוגמה: הוצאתי 120 שקל על איפור"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn-primary" disabled={loading || !text.trim()}>
          {loading ? 'מנתח...' : 'מלא טופס'}
        </button>
      </form>
    </div>
  );
}
