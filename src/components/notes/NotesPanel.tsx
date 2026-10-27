import Box from "carbon-react/lib/components/box";
import Button from "carbon-react/lib/components/button/__next__";
import Form from "carbon-react/lib/components/form";
import Note from "carbon-react/lib/components/note";
import Textarea from "carbon-react/lib/components/textarea";
import Typography from "carbon-react/lib/components/typography";
import { useState } from "react";

import { useNotes, type EntityRef } from "../../_data/activity";
import { formatDateTime } from "../../utils/format";

function NotesPanel({ entityType, entityId }: EntityRef) {
  const { notes, addNote } = useNotes({ entityType, entityId });
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string>();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!draft.trim()) {
      setError("Enter a note before saving");
      return;
    }
    addNote(draft.trim());
    setDraft("");
    setError(undefined);
  };

  return (
    <>
      <Form
        onSubmit={handleSubmit}
        saveButton={
          <Button variantType="primary" type="submit">
            Add note
          </Button>
        }
      >
        <Textarea
          label="New note"
          name="note"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          error={error}
          rows={3}
        />
      </Form>

      <Typography variant="h3" mt={3} mb={2}>
        Previous notes
      </Typography>
      {notes.length === 0 ? (
        <Typography>No notes yet.</Typography>
      ) : (
        notes.map((note) => (
          <Box key={note.id} mb={2}>
            <Note
              noteContent={note.content}
              name={note.author}
              createdDate={formatDateTime(note.createdAt)}
            />
          </Box>
        ))
      )}
    </>
  );
}

export default NotesPanel;
