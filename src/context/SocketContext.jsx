import { createContext, useState, useCallback, useEffect, useRef } from 'react'
import { initSocket, disconnectSocket, getSocket } from '../services/socket'

export const SocketContext = createContext()

export const SocketProvider = ({ children, user }) => {
  const [onlineUsers, setOnlineUsers] = useState([])
  const [typingUsers, setTypingUsers] = useState({})
  const [messages, setMessages] = useState([])
  const socketRef = useRef(null)

  // Initialize socket connection
  useEffect(() => {
    if (user?.id) {
      socketRef.current = initSocket(user.id)
      const socket = socketRef.current

      // Listen for online users
      socket.on('users_online', (users) => {
        setOnlineUsers(users)
      })

      // Listen for incoming messages
      socket.on('receive_message', (messageData) => {
        setMessages((prev) => [...prev, messageData])
      })

      // Listen for typing indicator
      socket.on('user_typing', (data) => {
        setTypingUsers((prev) => ({ ...prev, [data.senderId]: true }))
      })

      // Listen for stop typing
      socket.on('user_stop_typing', (data) => {
        setTypingUsers((prev) => {
          const updated = { ...prev }
          delete updated[data.senderId]
          return updated
        })
      })

      // Listen for status changes
      socket.on('user_status_changed', (data) => {
        console.log(`User ${data.userId} status changed to ${data.status}`)
      })

      // Listen for user offline
      socket.on('user_offline', (userId) => {
        setOnlineUsers((prev) => prev.filter((id) => id !== userId))
      })

      return () => {
        disconnectSocket()
      }
    }
  }, [user?.id])

  const sendMessage = useCallback((receiverId, message) => {
    if (socketRef.current && user?.id) {
      socketRef.current.emit('send_message', {
        senderId: user.id,
        receiverId,
        message,
        timestamp: new Date(),
      })
    }
  }, [user?.id])

  const sendTyping = useCallback((receiverId) => {
    if (socketRef.current && user?.id) {
      socketRef.current.emit('typing', {
        senderId: user.id,
        receiverId,
      })
    }
  }, [user?.id])

  const stopTyping = useCallback((receiverId) => {
    if (socketRef.current && user?.id) {
      socketRef.current.emit('stop_typing', {
        senderId: user.id,
        receiverId,
      })
    }
  }, [user?.id])

  const updateStatus = useCallback((status) => {
    if (socketRef.current && user?.id) {
      socketRef.current.emit('status_change', {
        userId: user.id,
        status,
      })
    }
  }, [user?.id])

  const isUserOnline = useCallback((userId) => {
    return onlineUsers.includes(userId)
  }, [onlineUsers])

  return (
    <SocketContext.Provider
      value={{
        onlineUsers,
        typingUsers,
        messages,
        sendMessage,
        sendTyping,
        stopTyping,
        updateStatus,
        isUserOnline,
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}
