import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import './Home.css'

function Home() {
  const { user, isAuthenticated } = useContext(AuthContext)

  return (
    <div className="home-page">
      <div className="home-container">
        <div className="hero-section">
          <h1>Welcome to ChatApp</h1>
          <p>Real-time chat application with Socket.io</p>

          {isAuthenticated ? (
            <div className="authenticated-content">
              <h2>Hello, {user?.name}! </h2>
              <p>You're logged in and ready to chat</p>
              <div className="cta-buttons">
                <Link to="/chat" className="btn btn-primary">
                  Go to Chat
                </Link>
                <Link to="/profile" className="btn btn-secondary">
                  View Profile
                </Link>
              </div>
            </div>
          ) : (
            <div className="guest-content">
              <p>Join our community and start chatting with friends!</p>
              <div className="cta-buttons">
                <Link to="/register" className="btn btn-primary">
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-secondary">
                  Already have an account?
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="features-section">
          <h2>Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>Real-time Chat</h3>
              <p>Instant messaging with Socket.io for real-time updates</p>
            </div>
            <div className="feature-card">
              <h3>User Status</h3>
              <p>See who's online, offline, or away in real-time</p>
            </div>
            <div className="feature-card">
              <h3>Typing Indicator</h3>
              <p>Know when someone is typing a message</p>
            </div>
            <div className="feature-card">
              <h3>Secure</h3>
              <p>JWT authentication and secured API endpoints</p>
            </div>
            <div className="feature-card">
              <h3>Responsive</h3>
              <p>Works seamlessly on desktop, tablet, and mobile</p>
            </div>
            <div className="feature-card">
              <h3>User Profiles</h3>
              <p>Create profile with bio and profile picture</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home

