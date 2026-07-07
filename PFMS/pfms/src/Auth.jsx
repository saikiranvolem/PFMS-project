import React, { useState } from 'react';
import './Auth.css';

function Auth({ setUser }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isLogin ? 'login' : 'register';
    
    const res = await fetch(`http://127.0.0.1:8000/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    
    const data = await res.json();
    if (res.ok) {
      if (isLogin) {
        setUser({ user_id: data.user_id, username: data.username });
      } else {
        alert("Registered successfully! Please sign in.");
        setIsLogin(true);
      }
    } else {
      alert(data.detail || "Authentication failed");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-left">
          <h2>{isLogin ? "Sign In" : "Create Account"}</h2>
          <form onSubmit={handleSubmit}>
            <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required />
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
            <p className="toggle-text" onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
            </p>
            <button type="submit" className="auth-btn">{isLogin ? "SIGN IN" : "SIGN UP"}</button>
          </form>
        </div>
        <div className="auth-right">
          <h2>Hello...!</h2>
          <p>Enter your personal details and start your journey with us</p>
        </div>
      </div>
    </div>
  );
}

export default Auth;