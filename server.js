const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

app.use(
    "/videos",
    express.static(path.join(__dirname, "uploads"))
);

const dataPath = path.join(
    __dirname,
    "data",
    "workouts.json"
);

function getWorkouts() {
    return JSON.parse(
        fs.readFileSync(dataPath, "utf8")
    );
}

app.get("/api/workouts", (req, res) => {
    res.json(getWorkouts());
});

app.listen(PORT, () => {
    console.log(
        `Gym Tracker running at http://localhost:${PORT}`
    );
});