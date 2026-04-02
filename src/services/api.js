import axios from 'axios'

// API base configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://backend-baat.onrender.com/api'

// Create axios instance with default config
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to every request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Handle response errors
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Register API call
export const registerUser = async (userData) => {
  try {
    const formData = new FormData()
    formData.append('name', userData.name)
    formData.append('email', userData.email)
    formData.append('password', userData.password)
    formData.append('confirmPassword', userData.confirmPassword)

    if (userData.profileImage) {
      formData.append('profileImage', userData.profileImage)
    }

    const response = await axios.post(`${API_BASE_URL}/register`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

// Login API call
export const loginUser = async (email, password) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/login`, { email, password })

    // Save token to localStorage
    if (response.data.token) {
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
    }

    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

// Logout
export const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

// Get auth token
export const getToken = () => {
  return localStorage.getItem('token')
}

// Get current user
export const getCurrentUser = () => {
  const user = localStorage.getItem('user')
  return user ? JSON.parse(user) : null
}

// User Profile APIs
export const getUserProfile = async () => {
  try {
    const response = await axiosInstance.get('/user/profile')
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const updateUserProfile = async (userData) => {
  try {
    const formData = new FormData()
    if (userData.name) formData.append('name', userData.name)
    if (userData.bio) formData.append('bio', userData.bio)
    if (userData.profileImage) formData.append('profileImage', userData.profileImage)

    const response = await axiosInstance.put('/user/profile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const getAllUsers = async () => {
  try {
    const response = await axiosInstance.get('/user/all-users')
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const updateUserStatus = async (status) => {
  try {
    const response = await axiosInstance.put('/user/status', { status })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

// Chat APIs
export const getMessages = async (receiverId) => {
  try {
    const response = await axiosInstance.get(`/chat/messages/${receiverId}`)
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const sendMessage = async (receiverId, messageData) => {
  try {
    const formData = new FormData()
    formData.append('receiverId', receiverId)
    formData.append('message', messageData.message || '')

    if (messageData.image) {
      formData.append('image', messageData.image)
    }

    const response = await axiosInstance.post('/chat/send-message', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const markAsRead = async (senderId) => {
  try {
    const response = await axiosInstance.put('/chat/mark-as-read', { senderId })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const getUnreadCount = async () => {
  try {
    const response = await axiosInstance.get('/chat/unread-count')
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export default axiosInstance

