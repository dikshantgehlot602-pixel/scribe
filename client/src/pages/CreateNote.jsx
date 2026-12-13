import NoteForm from '../components/NoteForm';

// Page for creating a new note
const CreateNote = () => {
  const handleSuccess = () => {
    // NoteForm handles navigation after success
  };

  return <NoteForm onSuccess={handleSuccess} />;
};

export default CreateNote;