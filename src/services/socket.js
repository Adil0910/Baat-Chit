import { io } from 'socket.io-client'

let socket = null

export const initSocket = (userId) => {
  const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

  socket = io(SOCKET_URL, {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  })

  // User comes online
  socket.emit('user_online', userId)

  return socket
}

export const getSocket = () => socket

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

// Socket event emitters
export const sendMessage = (senderId, receiverId, message) => {
  if (socket) {
    socket.emit('send_message', {
      senderId,
      receiverId,
      message,
      timestamp: new Date(),
    })
  }
}

export const sendTyping = (senderId, receiverId) => {
  if (socket) {
    socket.emit('typing', { senderId, receiverId })
  }
}

export const stopTyping = (senderId, receiverId) => {
  if (socket) {
    socket.emit('stop_typing', { senderId, receiverId })
  }
}

export const updateStatus = (userId, status) => {
  if (socket) {
    socket.emit('status_change', { userId, status })
  }
}

export default socket
