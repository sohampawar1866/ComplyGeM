import React, { createContext, useContext, useEffect, useState } from 'react'
import { io, Socket } from 'socket.io-client'

interface RealtimeNotification {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  timestamp: string
}

interface SocketContextType {
  socket: Socket | null
  isConnected: boolean
  notifications: RealtimeNotification[]
  dismissNotification: (id: string) => void
  sendMockBroadcast: (title: string, message: string, type?: RealtimeNotification['type']) => void
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState<boolean>(false)
  const [notifications, setNotifications] = useState<RealtimeNotification[]>([])

  useEffect(() => {
    // Attempt connection to live socket server
    let socketInstance: Socket | null = null
    try {
      socketInstance = io('http://localhost:8000', {
        autoConnect: true,
        reconnectionAttempts: 3,
        timeout: 3000,
        transports: ['websocket', 'polling'],
      })

      socketInstance.on('connect', () => {
        setIsConnected(true)
      })

      socketInstance.on('disconnect', () => {
        setIsConnected(false)
      })

      socketInstance.on('ocr_progress', (data) => {
        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}`,
            title: 'Document Verification Update',
            message: `Verifying ${data?.file_name || 'document'}: ${data?.progress || 100}% verified`,
            type: 'info',
            timestamp: new Date().toLocaleTimeString(),
          },
          ...prev.slice(0, 4),
        ])
      })

      socketInstance.on('compliance_ready', (data) => {
        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}`,
            title: 'Bid Compliance Evaluation Ready',
            message: `Scorecard generated for ${data?.company_name || data?.bidder_id || 'bid proposal'}: ${data?.score || 0}/100`,
            type: (data?.score || 0) >= 75 ? 'success' : 'warning',
            timestamp: new Date().toLocaleTimeString(),
          },
          ...prev.slice(0, 4),
        ])
      })

      socketInstance.on('bid_status_changed', (data) => {
        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}`,
            title: 'Bid Status Updated',
            message: `Tender application status updated to ${data?.status || 'Reviewed'}`,
            type: data?.status === 'shortlisted' ? 'success' : 'info',
            timestamp: new Date().toLocaleTimeString(),
          },
          ...prev.slice(0, 4),
        ])
      })

      setSocket(socketInstance)
    } catch {
      setIsConnected(false)
    }

    return () => {
      if (socketInstance) {
        socketInstance.disconnect()
      }
    }
  }, [])

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }

  const sendMockBroadcast = (
    title: string,
    message: string,
    type: RealtimeNotification['type'] = 'info'
  ) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title,
        message,
        type,
        timestamp: new Date().toLocaleTimeString(),
      },
      ...prev.slice(0, 4),
    ])
  }

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        notifications,
        dismissNotification,
        sendMockBroadcast,
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket(): SocketContextType {
  const context = useContext(SocketContext)
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}
