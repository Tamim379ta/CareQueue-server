import dotenv from "dotenv"
import path from "path"

dotenv.config({
    path: path.join(process.cwd(), ".env")
})
const config = {
    port: process.env.PORT,
    databaseUrl: process.env.DATABASE_URL,
    clientUrl: process.env.CLIENT_URL,
}

export default config