import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './components/Landing/Landing';
import Sandbox from './components/Sandbox/Sandbox';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/visualize" element={<Sandbox />} />
      </Routes>
    </Router>
  );
};

export default App;
