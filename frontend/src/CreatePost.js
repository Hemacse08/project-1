
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Register from './Component/Register.js';
import Login from './Component/Login.js';
import SplashScreen from './Component/SplashScreen.js';
import Feeds from './Component/Feeds.js';
import CreatePost from './Component/CreatePost.js';

function App() {
  const [showSplash, setShowSplash] = useState(true);  // Splash screen state
  const [showRegister, setShowRegister] = useState(true); // Login/Register state

  // Hide splash after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  // Toggle Login/Register
  const toggleScreen = () => {
    setShowRegister(!showRegister);
  };

  // If splash is showing, render only Splash
  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <Router>
      <div style={{ padding: "20px", fontFamily: "Arial" }}>
        <h1>My Blog App</h1>

        {/* Navigation */}
        <nav style={{ marginBottom: "20px" }}>
          <Link to="/" style={{ marginRight: "15px" }}>Feeds</Link>
          <Link to="/create" style={{ marginRight: "15px" }}>Create Post</Link>
          <Link to="/auth">Login/Register</Link>
        </nav>

        <Routes>
          {/* Feeds Screen */}
          <Route path="/" element={<Feeds />} />
          {/* Create Post Screen */}
          <Route path="/create" element={<CreatePost />} />
          {/* Auth Screen (Login/Register Toggle) */}
          <Route
            path="/auth"
            element={
              showRegister ? (
                <Register onSwitchToLogin={toggleScreen} />
              ) : (
                <Login onSwitchToRegister={toggleScreen} />
              )
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
