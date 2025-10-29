import { createContext, useContext, useEffect, useState } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { useAuth } from './AuthContext'

const WebSocketContext = createContext(null)

export const useWebSocket = () => {
  const context = useContext(WebSocketContext)
  if (!context) {
    throw new Error('useWebSocket must be used within WebSocketProvider')
  }
  return context
}

export const WebSocketProvider = ({ children }) => {
  const [client, setClient] = useState(null)
  const [connected, setConnected] = useState(false)
  const [notifications, setNotifications] = useState([])
  const { isAuthenticated, user } = useAuth()

  useEffect(() => {
    if (!isAuthenticated) return

    const stompClient = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log('WebSocket connected')
        setConnected(true)

        // Subscribe to user-specific queue
        if (user) {
          stompClient.subscribe('/user/queue/transactions', (message) => {
            const notification = JSON.parse(message.body)
            setNotifications((prev) => [...prev, notification])
          })
        }

        // Subscribe to admin topic
        stompClient.subscribe('/topic/transactions', (message) => {
          const notification = JSON.parse(message.body)
          console.log('Transaction update:', notification)
        })
      },
      onDisconnect: () => {
        console.log('WebSocket disconnected')
        setConnected(false)
      },
      onStompError: (frame) => {
        console.error('STOMP error:', frame)
      },
    })

    stompClient.activate()
    setClient(stompClient)

    return () => {
      if (stompClient) {
        stompClient.deactivate()
      }
    }
  }, [isAuthenticated, user])

  const clearNotifications = () => {
    setNotifications([])
  }

  const value = {
    client,
    connected,
    notifications,
    clearNotifications,
  }

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  )
}
