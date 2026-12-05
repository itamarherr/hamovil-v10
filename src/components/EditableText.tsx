import { useState } from "react";
import { Pencil, Check, X } from "lucide-react";

interface EditableTextProps {
  value: string;
  placeholder?: string;
  onSave: (value: string) => void;
}

export default function EditableText({
  value,
  placeholder = "טרם הוזן מידע",
  onSave,
}: EditableTextProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function startEditing() {
    setDraft(value);
    setEditing(true);
  }

  function save() {
    onSave(draft);
    setEditing(false);
  }

  if (!editing) {
    return (
      <div className="editable-text">
        <p>{value || placeholder}</p>

        <button className="edit-button" onClick={startEditing}>
          <Pencil size={16} />
          עריכה
        </button>
      </div>
    );
  }

  return (
    <div className="editable-text">
      <textarea
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        rows={5}
        autoFocus
        placeholder={placeholder}
      />

      <div className="edit-actions">
        <button className="primary-button" onClick={save}>
          <Check size={18} />
          אישור
        </button>

        <button className="secondary-button" onClick={() => setEditing(false)}>
          <X size={18} />
          ביטול
        </button>
      </div>
    </div>
  );
}
