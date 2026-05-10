import { useState } from 'react';

export default function CategoryEditor({ title, categories, onSave, saving }) {
  const [list, setList] = useState(categories);
  const [draft, setDraft] = useState('');

  const dirty = JSON.stringify(list) !== JSON.stringify(categories);

  const addOne = () => {
    const v = draft.trim();
    if (!v || list.includes(v)) {
      setDraft('');
      return;
    }
    setList([...list, v]);
    setDraft('');
  };

  const remove = (cat) => setList(list.filter((c) => c !== cat));

  return (
    <div className="space-y-3">
      {title && <h3 className="font-semibold">{title}</h3>}
      <div className="flex flex-wrap gap-2">
        {list.length === 0 && (
          <span className="text-sm text-gray-400">אין עדיין קטגוריות</span>
        )}
        {list.map((cat) => (
          <span
            key={cat}
            className="inline-flex items-center gap-1 rounded-full bg-brand-50 text-brand-700 px-3 py-1 text-sm border border-brand-200"
          >
            {cat}
            <button
              type="button"
              className="text-brand-700 hover:text-brand-900"
              onClick={() => remove(cat)}
              aria-label={`הסר ${cat}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className="input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addOne();
            }
          }}
          placeholder="קטגוריה חדשה"
        />
        <button type="button" className="btn-secondary" onClick={addOne}>
          הוסף
        </button>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn-primary"
          disabled={!dirty || saving}
          onClick={() => onSave(list)}
        >
          {saving ? 'שומר...' : 'שמור שינויים'}
        </button>
        {dirty && (
          <button type="button" className="btn-ghost" onClick={() => setList(categories)}>
            ביטול
          </button>
        )}
      </div>
    </div>
  );
}
