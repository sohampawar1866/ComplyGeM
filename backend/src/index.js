import dotenv from "dotenv";
import connectDB from "./db/index.js";
import { app } from "./app.js";
import { configurePassport } from "./config/passport.js";

dotenv.config({
    path: "./.env",
});

configurePassport();

connectDB()
    .then(() => {
        app.listen(process.env.PORT || 8000, () => {
            console.log(
                `Server is running at port ${process.env.PORT || 8000}`
            );
        });
    })
    .catch((err) => {
        console.log("MongoDB connection failed!!!", err);
    });