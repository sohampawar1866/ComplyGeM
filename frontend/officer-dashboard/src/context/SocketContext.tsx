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
        transports: ['polling', 'websocket'],
      })

      socketInstance.on('connect', () => {
        setIsConnected(true)
      })

      socketInstance.on('disconnect', () => {
        setIsConnected(false)
      })

      socketInstance.on('new_bid', (data) => {
        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}`,
            title: 'New Bid Submission Received',
            message: `Bid proposal submitted for tender ${data?.tender_number || data?.tender_id || 'tender'}`,
            type: 'info',
            timestamp: new Date().toLocaleTimeString(),
          },
          ...prev.slice(0, 4),
        ])
      })

      socketInstance.on('ocr_progress', (data) => {
        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}`,
            title: 'OCR Ingestion Update',
            message: `OCR extraction in progress for ${data?.file_name || 'dossier'}: ${data?.progress || 100}%`,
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
            title: 'Compliance Evaluation Scorecard Ready',
            message: `Scorecard generated for ${data?.company_name || data?.bidder_id || 'bidder'}: ${data?.score || 0}/100`,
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
            message: `Tender application status updated to ${data?.status || 'Evaluated'}`,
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
