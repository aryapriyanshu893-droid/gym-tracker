const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;
const HOST = "0.0.0.0";

app.use(express.json());


// ===============================
// FRONTEND
// ===============================

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);


// Explicit homepage
app.get("/", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "public",
            "index.html"
        )
    );

});


// ===============================
// VIDEOS
// ===============================

app.use(
    "/videos",
    express.static(
        path.join(__dirname, "uploads")
    )
);


// ===============================
// WORKOUT DATA
// ===============================

const dataPath = path.join(
    __dirname,
    "data",
    "workouts.json"
);


function getWorkouts() {

    return JSON.parse(
        fs.readFileSync(
            dataPath,
            "utf8"
        )
    );

}


app.get(
    "/api/workouts",
    (req, res) => {

        try {

            res.json(
                getWorkouts()
            );

        } catch (error) {

            console.error(error);

            res.status(500).json({
                error: "Unable to load workouts"
            });

        }

    }
);


// ===============================
// START SERVER
// ===============================

app.listen(
    PORT,
    HOST,
    () => {

        console.log(
            `Gym Tracker running on ${HOST}:${PORT}`
        );

    }
);