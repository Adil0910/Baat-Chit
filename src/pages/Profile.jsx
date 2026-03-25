import { useState, useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { getUserProfile, updateUserProfile } from '../services/api'
import './Profile.css'

function Profile() {
  const { user } = useContext(AuthContext)
  const [profile, setProfile] = useState(null)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [profileImage, setProfileImage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Fetch user profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getUserProfile()
        if (data.user) {
          setProfile(data.user)
          setName(data.user.name)
          setBio(data.user.bio || '')
        }
      } catch (err) {
        setError('Failed to load profile')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    if (user?.id) {
      fetchProfile()
    }
  }, [user?.id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setUpdating(true)

    try {
      const data = await updateUserProfile({
        name,
        bio,
        profileImage,
      })

      setProfile(data.user)
      setSuccess('Profile updated successfully!')
      setProfileImage(null)
    } catch (err) {
      setError(err.error || 'Failed to update profile')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return <div className="profile-page">Loading profile...</div>
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <h1>My Profile</h1>

        <div className="profile-content">
          {/* Profile Avatar Section */}
          <div className="profile-avatar-section">
            {profile?.profileImage ? (
              <img 
                src={`http://localhost:5000/${profile.profileImage}`} 
                alt="Profile" 
                className="profile-avatar" 
              />
            ) : (
              <div className="profile-avatar-placeholder">
                {profile?.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <h2>{profile?.name}</h2>
            <p className="profile-email">{profile?.email}</p>
          </div>

          {/* Profile Form Section */}
          <form onSubmit={handleSubmit} className="profile-form">
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="bio">Bio</label>
              <textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write something about yourself"
                rows="4"
              />
            </div>

            <div className="form-group">
              <label htmlFor="profileImage">Change Profile Picture</label>
              <input
                type="file"
                id="profileImage"
                onChange={(e) => setProfileImage(e.target.files[0])}
                accept="image/*"
              />
            </div>

            <button type="submit" className="update-btn" disabled={updating}>
              {updating ? 'Updating...' : 'Update Profile'}
            </button>
          </form>
        </div>

        <div className="profile-info">
          <h3>About You</h3>
          <p>
            <strong>Status:</strong> <span className={`status ${profile?.status}`}>● {profile?.status}</span>
          </p>
          <p>
            <strong>Last Seen:</strong> {new Date(profile?.lastSeen).toLocaleString()}
          </p>
          <p>
            <strong>Member Since:</strong> {new Date(profile?.createdAt).toLocaleDateString()}
          </p>
        </div>

        <div className="profile-links">
          <Link to="/chat" className="btn-link">
            Go to Chat
          </Link>
          <Link to="/" className="btn-link secondary">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Profile

