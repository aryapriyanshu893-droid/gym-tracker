const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();


// ==========================================
// SERVER SETTINGS
// ==========================================

const PORT = process.env.PORT || 3000;
const HOST = "0.0.0.0";


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(express.json());


// ==========================================
// FRONTEND
// public/index.html
// public/style.css
// public/app.js
// ==========================================

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);


// ==========================================
// HOME PAGE
// ==========================================

app.get("/", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "public",
            "index.html"
        )
    );

});


// ==========================================
// VIDEO FILES
//
// uploads/
//   monday/
//   tuesday/
//   wednesday/
//   ...
//
// Browser URL:
// /videos/monday/bench-press.mp4
//
// Actual file:
// uploads/monday/bench-press.mp4
// ==========================================

app.use(
    "/videos",
    express.static(
        path.join(__dirname, "uploads")
    )
);


// ==========================================
// WORKOUT DATA
// ==========================================

const workoutsPath = path.join(
    __dirname,
    "data",
    "workouts.json"
);


// ==========================================
// GET WORKOUTS
// ==========================================

app.get(
    "/api/workouts",
    (req, res) => {

        try {

            const workoutData =
                fs.readFileSync(
                    workoutsPath,
                    "utf8"
                );

            const workouts =
                JSON.parse(workoutData);

            res.json(workouts);

        } catch (error) {

            console.error(
                "Workout data error:",
                error
            );

            res.status(500).json({
                error: "Unable to load workout data"
            });

        }

    }
);


// ==========================================
// HEALTH CHECK
// ==========================================

app.get(
    "/api/health",
    (req, res) => {

        res.json({
            status: "OK",
            message: "Gym Tracker server is running"
        });

    }
);


// ==========================================
// 404 HANDLER
// ==========================================

app.use(
    (req, res) => {

        res.status(404).send(
            "Gym Tracker: Page Not Found"
        );

    }
);


// ==========================================
// START SERVER
// ==========================================

app.listen(
    PORT,
    HOST,
    () => {

        console.log(
            `Gym Tracker running at http://${HOST}:${PORT}`
        );

    }
);