import { createContext, useContext, useState, useEffect } from 'react'
import { authApi } from '../services/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')

    if (token && userData) {
      setUser(JSON.parse(userData))
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const { data } = await authApi.login(email, password)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify({
      email: data.email,
      name: data.name,
      roles: data.roles,
    }))
    setUser({
      email: data.email,
      name: data.name,
      roles: data.roles,
    })
  }

  const register = async (name, email, password, phone) => {
    const { data } = await authApi.register(name, email, password, phone)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify({
      email: data.email,
      name: data.name,
      roles: data.roles,
    }))
    setUser({
      email: data.email,
      name: data.name,
      roles: data.roles,
    })
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const value = {
    user,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    loading,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
