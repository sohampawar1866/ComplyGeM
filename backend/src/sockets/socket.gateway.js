import { Server } from "socket.io"

const initSocketIO = (server) => {
    const io = new Server(server, {
        cors: {
            origin: [
                process.env.CORS_ORIGIN || "http://localhost:5173",
                "http://localhost:5173",
                "http://localhost:5174",
                "http://127.0.0.1:5173",
                "http://127.0.0.1:5174",
            ],
            credentials: true
        }
    })

    io.on("connection", (socket) => {
        const { userId, role } = socket.handshake.query

        if (role === "ADMIN" || role === "PROCUREMENT_OFFICER") {
            socket.join("admin")
        }

        if (userId) {
            socket.join(`bidder:${userId}`)
        }

        socket.on("join_tender", (tenderId) => {
            socket.join(`tender:${tenderId}`)
        })

        socket.on("leave_tender", (tenderId) => {
            socket.leave(`tender:${tenderId}`)
        })

        socket.on("disconnect", () => {})
    })

    return io
}

export { initSocketIO }
