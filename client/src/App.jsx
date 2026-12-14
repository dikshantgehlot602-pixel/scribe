
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { NotesProvider } from './context/NotesContext';
import { ToastProvider } from './context/ToastContext';

import Navbar from './components/Navbar';
import Toast from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';

import NotesList from './pages/NotesList';
import CreateNote from './pages/CreateNote';
import EditNote from './pages/EditNote';
import ProfileCardGenerator from './pages/ProfileCardGenerator';
import ProfileCardView from './pages/ProfileCardView';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';

import './App.css';

const App = () => {
  return (
    <AuthProvider>
      <NotesProvider>
        <ToastProvider>
          <BrowserRouter>
            <div className="app">
              <Navbar />

              <main style={{ minHeight: '100vh' }}>
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />

                  <Route
                    path="/"
                    element={
                      <ProtectedRoute>
                        <NotesList />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/notes/new"
                    element={
                      <ProtectedRoute>
                        <CreateNote />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/notes/:id/edit"
                    element={
                      <ProtectedRoute>
                        <EditNote />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/profile-card"
                    element={<ProfileCardGenerator />}
                  />

                  <Route
                    path="/profile-card/view"
                    element={<ProfileCardView />}
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>

              <Toast />
            </div>
          </BrowserRouter>
        </ToastProvider>
      </NotesProvider>
    </AuthProvider>
  );
};

export default App;
