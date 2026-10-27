import Box from "carbon-react/lib/components/box";
import Button from "carbon-react/lib/components/button/__next__";
import Form from "carbon-react/lib/components/form";
import Note from "carbon-react/lib/components/note";
import Textarea from "carbon-react/lib/components/textarea";
import Typography from "carbon-react/lib/components/typography";
import { useEffect, useState } from "react";

import { useNotes, type EntityRef } from "../../_data/activity";
import { formatDateTime } from "../../utils/format";

function NotesPanel({ entityType, entityId }: EntityRef) {
  const { notes, addNote } = useNotes({ entityType, entityId });
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<boolean>(false);

  // A11Y-FAIL (2.2.1 Timing Adjustable): unsaved drafts are silently discarded after 20 seconds with no warning or way to extend.
  useEffect(() => {
    if (!draft) return;
    const timer = setTimeout(() => setDraft(""), 20000);
    return () => clearTimeout(timer);
  }, [draft]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!draft.trim()) {
      setError(true);
      return;
    }
    addNote(draft.trim());
    setDraft("");
    setError(false);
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
          // A11Y-FAIL (3.3.2 Labels or Instructions / 4.1.2 Name, Role, Value): visible label replaced with placeholder text only.
          placeholder="Type a note..."
          name="note"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          // A11Y-FAIL (3.3.1 Error Identification): error shown only as a red border, with no text describing it.
          error={error}
          rows={3}
        />
      </Form>

      {/* A11Y-FAIL (1.3.1 Info and Relationships): section heading rendered as styled text, not a heading. */}
      <Typography
        variant="span"
        fontSize="20px"
        fontWeight="700"
        display="block"
        mt={3}
        mb={2}
      >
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
