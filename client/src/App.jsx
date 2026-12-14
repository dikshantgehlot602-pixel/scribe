import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { NotesProvider } from './context/NotesContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import NotesList from './pages/NotesList';
import CreateNote from './pages/CreateNote';
import EditNote from './pages/EditNote';
import Toast from './components/Toast';
import './App.css';
import ProfileCardGenerator from './pages/ProfileCardGenerator';
import ProfileCardView from './pages/ProfileCardView';

// Main application component with routing
const App = () => {
  return (
    <NotesProvider>
      <ToastProvider>
        <BrowserRouter>
          <div className="app">
            <Navbar />
            <main style={{ minHeight: '100vh' }}>
              <Routes>
                <Route path="/" element={<NotesList />} />
                <Route path="/notes/new" element={<CreateNote />} />
                <Route path="/notes/:id/edit" element={<EditNote />} />
                <Route
                  path="/profile-card"
                  element={<ProfileCardGenerator />}
                />
                <Route path="/profile-card" element={<ProfileCardGenerator />} />
                <Route
                  path="/profile-card/view"
                  element={<ProfileCardView />}
                />
              </Routes>
            </main>
            <Toast />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </NotesProvider>
  );
};

export default App;