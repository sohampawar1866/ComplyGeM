import { Server } from "socket.io"

let ioInstance = null;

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

    ioInstance = io;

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

const getIO = () => ioInstance;

const emitOcrProgress = (data) => {
    if (!ioInstance) return;
    ioInstance.emit("ocr_progress", data);
    if (data.tender_id) ioInstance.to(`tender:${data.tender_id}`).emit("ocr_progress", data);
    if (data.user_id) ioInstance.to(`bidder:${data.user_id}`).emit("ocr_progress", data);
};

const emitComplianceReady = (data) => {
    if (!ioInstance) return;
    ioInstance.emit("compliance_ready", data);
    ioInstance.to("admin").emit("compliance_ready", data);
    if (data.tender_id) ioInstance.to(`tender:${data.tender_id}`).emit("compliance_ready", data);
    if (data.user_id) ioInstance.to(`bidder:${data.user_id}`).emit("compliance_ready", data);
};

const emitNewBid = (data) => {
    if (!ioInstance) return;
    ioInstance.emit("new_bid", data);
    ioInstance.to("admin").emit("new_bid", data);
    if (data.tender_id) ioInstance.to(`tender:${data.tender_id}`).emit("new_bid", data);
};

const emitBidStatusChanged = (data) => {
    if (!ioInstance) return;
    ioInstance.emit("bid_status_changed", data);
    if (data.tender_id) ioInstance.to(`tender:${data.tender_id}`).emit("bid_status_changed", data);
    if (data.user_id) ioInstance.to(`bidder:${data.user_id}`).emit("bid_status_changed", data);
};

export {
    initSocketIO,
    getIO,
    emitOcrProgress,
    emitComplianceReady,
    emitNewBid,
    emitBidStatusChanged,
}

