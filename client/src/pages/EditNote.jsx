import NoteForm from '../components/NoteForm';

// Page for editing an existing note
const EditNote = () => {
  const handleSuccess = () => {
    // NoteForm handles navigation after success
  };

  return <NoteForm onSuccess={handleSuccess} />;
};

export default EditNote;