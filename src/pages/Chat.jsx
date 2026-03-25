import { useState, useContext, useEffect } from 'react'
import { AuthContext } from '../context/AuthContext'
import { SocketContext } from '../context/SocketContext'
import { getAllUsers, getMessages, sendMessage, updateUserProfile } from '../services/api'
import './Chat.css'

function Chat() {
  const { user, updateUser } = useContext(AuthContext)
  const { sendMessage: emitMessage, sendTyping, stopTyping, onlineUsers, typingUsers } = useContext(SocketContext)
  const [selectedUser, setSelectedUser] = useState(null)
  const [users, setUsers] = useState([])
  const [filteredUsers, setFilteredUsers] = useState([])
  const [messages, setMessages] = useState([])
  const [messageInput, setMessageInput] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sendingMessage, setSendingMessage] = useState(false)
  const [showDetailsMobile, setShowDetailsMobile] = useState(false)
  const [showDetailsFullPage, setShowDetailsFullPage] = useState(false)
  const [editName, setEditName] = useState('')
  const [editImage, setEditImage] = useState(null)
  const [editImagePreview, setEditImagePreview] = useState(null)
  const [isUpdating, setIsUpdating] = useState(false)
  const [showUsersList, setShowUsersList] = useState(true)

  // Fetch all users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getAllUsers()
        if (data.users) {
          setUsers(data.users)
          setFilteredUsers(data.users)
        }
      } catch (error) {
        console.error('Error fetching users:', error)
      } finally {
        setLoading(false)
      }
    }

    if (user?.id) {
      fetchUsers()
    }
  }, [user?.id])

  // Search users by name
  const handleSearch = (value) => {
    setSearchInput(value)
    if (value.trim() === '') {
      setFilteredUsers(users)
    } else {
      const filtered = users.filter((u) =>
        u.name.toLowerCase().includes(value.toLowerCase())
      )
      setFilteredUsers(filtered)
    }
  }

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      // Preview image
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  // Remove selected image
  const removeImage = () => {
    setImageFile(null)
    setImagePreview(null)
  }

  // Fetch messages when user is selected
  useEffect(() => {
    const fetchMessagesData = async () => {
      if (!selectedUser) return

      try {
        const data = await getMessages(selectedUser._id)
        if (data.messages) {
          setMessages(data.messages)
        }
      } catch (error) {
        console.error('Error fetching messages:', error)
      }
    }

    fetchMessagesData()
  }, [selectedUser])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!messageInput.trim() && !imageFile) return
    if (!selectedUser) return

    setSendingMessage(true)

    try {
      // Emit socket event for real-time update
      emitMessage(selectedUser._id, messageInput || '[Image]')

      // Save message to database with axios
      const data = await sendMessage(selectedUser._id, {
        message: messageInput,
        image: imageFile,
      })

      if (data.chat) {
        setMessages((prev) => [...prev, data.chat])
        setMessageInput('')
        removeImage()
        stopTyping(selectedUser._id)
      }
    } catch (error) {
      console.error('Error sending message:', error)
      alert('Message send failed: ' + (error.error || 'Unknown error'))
    } finally {
      setSendingMessage(false)
    }
  }

  const handleTyping = () => {
    if (selectedUser) {
      sendTyping(selectedUser._id)
    }
  }

  const handleDetailsClick = () => {
    setShowDetailsFullPage(true)
    setEditName(user?.name || '')
  }

  const handleEditImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setEditImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setEditImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    setIsUpdating(true)

    try {
      const data = await updateUserProfile({
        name: editName || user?.name,
        profileImage: editImage,
      })

      if (data.user) {
        // Update user in context and localStorage
        updateUser(data.user)
        setShowDetailsFullPage(false)
        setEditImage(null)
        setEditImagePreview(null)
        alert('Profile updated successfully!')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      alert('Failed to update profile')
    } finally {
      setIsUpdating(false)
    }
  }

  if (loading) {
    return <div className="chat-page">Loading users...</div>
  }

  if (showDetailsFullPage) {
    return (
      <div className="profile-edit-page">
        <div className="profile-edit-container">
          <div className="edit-header">
            <h2>My Profile</h2>
            <button 
              className="back-btn"
              onClick={() => setShowDetailsFullPage(false)}
            >
              ← Back
            </button>
          </div>

          <form onSubmit={handleUpdateProfile} className="edit-form">
            {/* Profile Image Section */}
            <div className="edit-image-section">
              <div className="edit-image-preview">
                {editImagePreview ? (
                  <img src={editImagePreview} alt="Profile preview" />
                ) : user?.profileImage ? (
                  <img src={`http://localhost:5000/${user.profileImage}`} alt="Profile" />
                ) : (
                  <div className="avatar-placeholder-large">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <label htmlFor="profile-image-edit" className="change-photo-btn">
                Change Photo
              </label>
              <input
                id="profile-image-edit"
                type="file"
                accept="image/*"
                onChange={handleEditImageChange}
                className="hidden-input"
              />
            </div>

            {/* Name Edit Section */}
            <div className="edit-form-group">
              <label htmlFor="edit-name">Full Name</label>
              <input
                id="edit-name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Enter your name"
                className="edit-input"
              />
            </div>

            {/* Display Email (Read-only) */}
            <div className="edit-form-group">
              <label>Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="edit-input disabled"
              />
            </div>

            {/* Buttons */}
            <div className="edit-buttons">
              <button 
                type="submit" 
                className="save-btn"
                disabled={isUpdating}
              >
                {isUpdating ? 'Saving...' : 'Save Changes'}
              </button>
              <button 
                type="button"
                className="cancel-btn"
                onClick={() => setShowDetailsFullPage(false)}
                disabled={isUpdating}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-page">
      <div className="chat-container">
        {/* Users list */}
        <div className={`users-list ${showUsersList ? 'active' : ''}`}>
          <h2>Messages</h2>

          {/* Search bar */}
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search users..."
              value={searchInput}
              onChange={(e) => handleSearch(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="users-container">
            {filteredUsers.length === 0 ? (
              <p className="no-users">
                {searchInput ? 'No users found' : 'No users available'}
              </p>
            ) : (
              filteredUsers.map((u) => (
                <div
                  key={u._id}
                  className={`user-item ${selectedUser?._id === u._id ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedUser(u)
                    setShowUsersList(false)
                  }}
                >
                  <div className="user-avatar">
                    {u.profileImage ? (
                      <img src={`http://localhost:5000/${u.profileImage}`} alt={u.name} />
                    ) : (
                      <div className="avatar-placeholder">{u.name.charAt(0).toUpperCase()}</div>
                    )}
                  </div>
                  <div className="user-info">
                    <h4>{u.name}</h4>
                    <p className={`status ${onlineUsers.includes(u._id) ? 'online' : 'offline'}`}>
                      {onlineUsers.includes(u._id) ? '● Online' : '● Offline'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat window */}
        <div className="chat-window">
          {selectedUser ? (
            <>
              {/* Chat header */}
              <div className="chat-header">
                <div className="header-left" onClick={() => setShowUsersList(true)}>
                  <div className="header-avatar">
                    {selectedUser.profileImage ? (
                      <img src={`http://localhost:5000/${selectedUser.profileImage}`} alt={selectedUser.name} />
                    ) : (
                      <div className="avatar-placeholder-small">
                        {selectedUser.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <h2>{selectedUser.name}</h2>
                </div>
                <div className="header-right">
                  <span className={`status-badge ${onlineUsers.includes(selectedUser._id) ? 'online' : 'offline'}`}>
                    {onlineUsers.includes(selectedUser._id) ? '● Online' : '● Offline'}
                  </span>
                  <button 
                    className="details-toggle-btn"
                    onClick={handleDetailsClick}
                    title="View details"
                  >
                    ⓘ
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="messages-container">
                {messages.length === 0 ? (
                  <div className="no-messages">Start a conversation!</div>
                ) : (
                  messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`message ${msg.sender._id === user.id ? 'sent' : 'received'}`}
                    >
                      <div className="message-content">
                        {msg.image && (
                          <img src={`http://localhost:5000/${msg.image}`} alt="message" className="message-image" />
                        )}
                        {msg.message && <p>{msg.message}</p>}
                        <span className="timestamp">
                          {new Date(msg.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}

                {/* Typing indicator */}
                {typingUsers[selectedUser._id] && (
                  <div className="message received typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                )}
              </div>

              {/* Message input with image preview */}
              <form onSubmit={handleSendMessage} className="message-form">
                {/* Image Preview */}
                {imagePreview && (
                  <div className="image-preview">
                    <img src={imagePreview} alt="preview" />
                    <button
                      type="button"
                      className="remove-image-btn"
                      onClick={removeImage}
                    >
                      ✕
                    </button>
                  </div>
                )}

                {/* Message Input */}
                <div className="input-group">
                  <label htmlFor="image-input" className="image-input-label">
                    📎
                  </label>
                  <input
                    id="image-input"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="image-input"
                  />

                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onInput={handleTyping}
                    className="message-input"
                    disabled={sendingMessage}
                  />
                  <button type="submit" className="send-btn" disabled={sendingMessage}>
                    {sendingMessage ? '...' : '➤'}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="no-chat-selected">
              <p>Select a user to start chatting</p>
            </div>
          )}
        </div>

        {/* User Profile Sidebar */}
        {selectedUser && (
          <div className={`user-profile-sidebar ${showDetailsMobile ? 'show-mobile' : ''}`}>
            <div className="sidebar-header">
              <h3>Details</h3>
            </div>

            {/* Profile Avatar */}
            <div className="profile-section">
              {selectedUser.profileImage ? (
                <img src={`http://localhost:5000/${selectedUser.profileImage}`} alt={selectedUser.name} className="profile-avatar" />
              ) : (
                <div className="profile-avatar-placeholder">
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="info-section">
              <div className="info-item">
                <label>Name</label>
                <p>{selectedUser.name}</p>
              </div>

              <div className="info-item">
                <label>Email</label>
                <p>{selectedUser.email}</p>
              </div>

              <div className="info-item">
                <label>Status</label>
                <p className={`status-badge ${selectedUser.status}`}>
                  {selectedUser.status === 'online' && '● Online'}
                  {selectedUser.status === 'offline' && '● Offline'}
                  {selectedUser.status === 'away' && '● Away'}
                </p>
              </div>

              {selectedUser.bio && (
                <div className="info-item">
                  <label>Bio</label>
                  <p>{selectedUser.bio}</p>
                </div>
              )}

              <div className="info-item">
                <label>Last Seen</label>
                <p>{new Date(selectedUser.lastSeen).toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Chat


