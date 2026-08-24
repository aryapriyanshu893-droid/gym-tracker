// ==========================================
// GYM TRACKER APP
// ==========================================

let workoutData = {};

let completedSets = JSON.parse(
    localStorage.getItem("completedSets") || "{}"
);


// ==========================================
// GET TODAY
// ==========================================

function getToday() {

    const days = [
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday"
    ];

    return days[new Date().getDay()];
}


// ==========================================
// LOAD WORKOUT DATA
// ==========================================

async function loadWorkout() {

    try {

        const response =
            await fetch("/api/workouts");

        if (!response.ok) {
            throw new Error("Workout API failed");
        }

        workoutData =
            await response.json();

        showWorkout();

    } catch (error) {

        console.error(error);

        const container =
            document.getElementById(
                "workoutContainer"
            );

        if (container) {

            container.innerHTML = `
                <div class="rest-day">

                    <div class="rest-emoji">
                        ⚠️
                    </div>

                    <h3>
                        Unable to load workout
                    </h3>

                    <p>
                        Please refresh the page.
                    </p>

                </div>
            `;

        }

    }
}


// ==========================================
// SHOW TODAY'S WORKOUT
// ==========================================

function showWorkout() {

    const today =
        getToday();

    showSpecificDay(today);

}


// ==========================================
// SHOW ANY SELECTED DAY
// ==========================================

function showSpecificDay(day) {

    const workout =
        workoutData[day];

    if (!workout) return;


    // --------------------------------------
    // DAY NAME
    // --------------------------------------

    const dayName =
        day.charAt(0).toUpperCase()
        + day.slice(1);


    const dayTitle =
        document.getElementById(
            "dayTitle"
        );

    if (dayTitle) {

        dayTitle.textContent =
            dayName;

    }


    // --------------------------------------
    // DATE
    // --------------------------------------

    const todayDate =
        document.getElementById(
            "todayDate"
        );

    if (todayDate) {

        if (day === getToday()) {

            todayDate.textContent =
                new Date().toLocaleDateString(
                    "en-IN",
                    {
                        day: "numeric",
                        month: "short"
                    }
                );

        } else {

            todayDate.textContent =
                "Weekly Plan";

        }

    }


    // --------------------------------------
    // MUSCLE GROUP
    // --------------------------------------

    const muscleTitle =
        document.getElementById(
            "muscleTitle"
        );

    if (muscleTitle) {

        muscleTitle.textContent =
            workout.muscles.join(" + ");

    }


    // --------------------------------------
    // WORKOUT CONTAINER
    // --------------------------------------

    const container =
        document.getElementById(
            "workoutContainer"
        );

    if (!container) return;


    container.innerHTML = "";


    // --------------------------------------
    // RECOVERY / REST DAY
    // --------------------------------------

    if (
        !workout.exercises ||
        workout.exercises.length === 0
    ) {

        container.innerHTML = `

            <div class="rest-day">

                <div class="rest-emoji">
                    😴
                </div>

                <h3>
                    Recovery Day
                </h3>

                <p>
                    Rest, recover and get ready
                    for the next workout.
                </p>

            </div>

        `;

        updateProgress(workout, day);

        return;
    }


    // --------------------------------------
    // EXERCISES
    // --------------------------------------

    workout.exercises.forEach(
        (exercise, exerciseIndex) => {

            const card =
                document.createElement(
                    "div"
                );

            card.className =
                "exercise-card";


            // ------------------------------
            // SET BUTTONS
            // ------------------------------

            let setsHTML = "";


            for (
                let set = 1;
                set <= exercise.sets;
                set++
            ) {

                const key =
                    `${day}-${exerciseIndex}-${set}`;


                const completed =
                    completedSets[key] === true;


                setsHTML += `

                    <button
                        class="set ${
                            completed
                                ? "completed"
                                : ""
                        }"
                        onclick="toggleSet('${key}', '${day}')"
                    >

                        ${
                            completed
                                ? "✓"
                                : `Set ${set}`
                        }

                    </button>

                `;

            }


            // ------------------------------
            // VIDEO BUTTON
            // ------------------------------

            let videoHTML = "";


            if (exercise.video) {

                videoHTML = `

                    <button
                        class="video-button"
                        onclick="openVideo(
                            '${exercise.video}',
                            '${escapeQuotes(exercise.name)}'
                        )"
                    >

                        ▶ Watch Exercise

                    </button>

                `;

            }


            // ------------------------------
            // CARD
            // ------------------------------

            card.innerHTML = `

                <div class="exercise-header">

                    <div>

                        <div class="exercise-name">
                            ${exercise.name}
                        </div>

                        <div class="reps">
                            ${exercise.sets}
                            sets ×
                            ${exercise.reps}
                            reps
                        </div>

                    </div>

                </div>


                <div class="sets">

                    ${setsHTML}

                </div>


                ${videoHTML}

            `;


            container.appendChild(card);

        }
    );


    // --------------------------------------
    // UPDATE PROGRESS
    // --------------------------------------

    updateProgress(
        workout,
        day
    );

}


// ==========================================
// ESCAPE QUOTES
// ==========================================

function escapeQuotes(text) {

    return String(text)
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/"/g, '\\"');

}


// ==========================================
// TOGGLE SET
// ==========================================

function toggleSet(
    key,
    day = getToday()
) {

    completedSets[key] =
        !completedSets[key];


    localStorage.setItem(
        "completedSets",
        JSON.stringify(
            completedSets
        )
    );


    showSpecificDay(day);

}


// ==========================================
// UPDATE PROGRESS
// ==========================================

function updateProgress(
    workout,
    day = getToday()
) {

    let total = 0;

    let completed = 0;


    if (
        workout &&
        workout.exercises
    ) {

        workout.exercises.forEach(
            (
                exercise,
                exerciseIndex
            ) => {

                total +=
                    exercise.sets;


                for (
                    let set = 1;
                    set <= exercise.sets;
                    set++
                ) {

                    const key =
                        `${day}-${exerciseIndex}-${set}`;


                    if (
                        completedSets[key]
                    ) {

                        completed++;

                    }

                }

            }
        );

    }


    const percentage =
        total === 0
            ? 0
            : Math.round(
                (
                    completed /
                    total
                ) * 100
            );


    const progressText =
        document.getElementById(
            "progressText"
        );


    if (progressText) {

        progressText.textContent =
            `${percentage}%`;

    }


    const progressFill =
        document.getElementById(
            "progressFill"
        );


    if (progressFill) {

        progressFill.style.width =
            `${percentage}%`;

    }


    const setCount =
        document.getElementById(
            "setCount"
        );


    if (setCount) {

        setCount.textContent =
            `${completed} / ${total} sets completed`;

    }

}


// ==========================================
// WEEKLY PLAN
// ==========================================

function openWeeklyPlan() {

    const modal =
        document.getElementById(
            "weeklyModal"
        );


    const daysContainer =
        document.getElementById(
            "weeklyDays"
        );


    if (
        !modal ||
        !daysContainer
    ) {

        console.error(
            "Weekly Plan elements missing"
        );

        return;

    }


    const days = [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday"
    ];


    const today =
        getToday();


    daysContainer.innerHTML = "";


    days.forEach(
        day => {

            const workout =
                workoutData[day];


            if (!workout) return;


            const button =
                document.createElement(
                    "button"
                );


            button.className =
                "weekly-day";


            if (day === today) {

                button.classList.add(
                    "today"
                );

            }


            const dayName =
                day.charAt(0).toUpperCase()
                + day.slice(1);


            button.innerHTML = `

                <span class="weekly-day-name">

                    ${dayName}

                </span>


                <span class="weekly-muscles">

                    ${workout.muscles.join(" + ")}

                </span>


                <span class="arrow">

                    →

                </span>

            `;


            button.onclick = () => {

                closeWeeklyPlan();

                showSpecificDay(day);

            };


            daysContainer.appendChild(
                button
            );

        }
    );


    modal.classList.add(
        "show"
    );

}


// ==========================================
// CLOSE WEEKLY PLAN
// ==========================================

function closeWeeklyPlan() {

    const modal =
        document.getElementById(
            "weeklyModal"
        );


    if (modal) {

        modal.classList.remove(
            "show"
        );

    }

}


// ==========================================
// VIDEO MODAL
// ==========================================

function openVideo(
    video,
    name
) {

    const modal =
        document.getElementById(
            "videoModal"
        );


    const player =
        document.getElementById(
            "exerciseVideo"
        );


    const title =
        document.getElementById(
            "videoTitle"
        );


    if (
        !modal ||
        !player ||
        !title
    ) return;


    title.textContent =
        name;


    player.src =
        video;


    modal.classList.add(
        "show"
    );


    player.play().catch(
        () => {}
    );

}


// ==========================================
// CLOSE VIDEO
// ==========================================

function closeVideo() {

    const modal =
        document.getElementById(
            "videoModal"
        );


    const player =
        document.getElementById(
            "exerciseVideo"
        );


    if (player) {

        player.pause();

        player.src = "";

    }


    if (modal) {

        modal.classList.remove(
            "show"
        );

    }

}


// ==========================================
// CLOSE MODALS WHEN CLICKING BACKGROUND
// ==========================================

document.addEventListener(
    "click",
    function(event) {

        const videoModal =
            document.getElementById(
                "videoModal"
            );


        const weeklyModal =
            document.getElementById(
                "weeklyModal"
            );


        if (
            videoModal &&
            event.target === videoModal
        ) {

            closeVideo();

        }


        if (
            weeklyModal &&
            event.target === weeklyModal
        ) {

            closeWeeklyPlan();

        }

    }
);


// ==========================================
// ESC KEY
// ==========================================

document.addEventListener(
    "keydown",
    function(event) {

        if (
            event.key !== "Escape"
        ) return;


        closeVideo();

        closeWeeklyPlan();

    }
);


// ==========================================
// SERVICE WORKER
// ==========================================

if (
    "serviceWorker" in navigator
) {

    window.addEventListener(
        "load",
        () => {

            navigator.serviceWorker
                .register(
                    "/service-worker.js"
                )
                .catch(
                    error => {

                        console.error(
                            "Service Worker Error:",
                            error
                        );

                    }
                );

        }
    );

}


// ==========================================
// START APP
// ==========================================

loadWorkout();