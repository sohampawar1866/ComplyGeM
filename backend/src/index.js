import http from "http"
import dotenv from "dotenv"
import connectDB from "./db/index.js"
import { app } from "./app.js"
import { configurePassport } from "./config/passport.js"
import { initSocketIO } from "./sockets/socket.gateway.js"

dotenv.config({ path: "./.env" })

configurePassport()

const server = http.createServer(app)
const io = initSocketIO(server)

app.set("io", io)

connectDB()
    .then(() => {
        server.listen(process.env.PORT || 8000, () => {
            console.log(`Server is running at port ${process.env.PORT || 8000}`)
        })
    })
    .catch((err) => {
        console.log("MongoDB connection failed", err)
    })