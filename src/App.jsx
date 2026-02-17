import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import './App.css';

import QuizPage from './components/QuizPage';
import PPTPage from './components/PPTPage';
import AdminPage from './components/AdminPage';
import MenuPage from './components/MenuPage';
import StudentLoginPage from './components/StudentLoginPage';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<StudentLoginPage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/ppt" element={<PPTPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </Router>
  );
};

export default App;
