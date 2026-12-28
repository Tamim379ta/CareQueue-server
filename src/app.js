import express from "express";

const app = express();

app.use(express.json())
app.use(express.text())




app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "welcome to the CareQueue API",
        author: "Tamim Tahsan"

    })
})

export default app