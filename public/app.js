let workoutData = {};

let completedSets = JSON.parse(
    localStorage.getItem("completedSets") || "{}"
);


// TODAY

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


// LOAD DATA

async function loadWorkout() {

    try {

        const response =
            await fetch("/api/workouts");

        workoutData =
            await response.json();

        showWorkout();

    } catch (error) {

        console.error(error);

        document.getElementById(
            "workoutContainer"
        ).innerHTML = `
            <div class="rest-day">
                ⚠️
                <h3>Unable to load workout</h3>
            </div>
        `;
    }
}


// SHOW WORKOUT

function showWorkout() {

    const today = getToday();

    const workout = workoutData[today];

    const dayName =
        today.charAt(0).toUpperCase()
        + today.slice(1);

    document.getElementById(
        "dayTitle"
    ).textContent = dayName;


    document.getElementById(
        "todayDate"
    ).textContent =
        new Date().toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short"
            }
        );


    if (!workout) return;


    document.getElementById(
        "muscleTitle"
    ).textContent =
        workout.muscles.join(" + ");


    const container =
        document.getElementById(
            "workoutContainer"
        );


    container.innerHTML = "";


    if (
        workout.exercises.length === 0
    ) {

        container.innerHTML = `
            <div class="rest-day">
                <div class="rest-emoji">😴</div>
                <h3>Rest Day</h3>
                <p>Recovery day. Get ready for the next workout.</p>
            </div>
        `;

        updateProgress(workout);

        return;
    }


    workout.exercises.forEach(
        (exercise, exerciseIndex) => {

            const card =
                document.createElement("div");

            card.className =
                "exercise-card";


            let setsHTML = "";


            for (
                let set = 1;
                set <= exercise.sets;
                set++
            ) {

                const key =
                    `${today}-${exerciseIndex}-${set}`;

                const completed =
                    completedSets[key] === true;


                setsHTML += `
                    <button
                        class="set ${
                            completed
                                ? "completed"
                                : ""
                        }"
                        onclick="toggleSet('${key}')"
                    >
                        ${
                            completed
                                ? "✓"
                                : `Set ${set}`
                        }
                    </button>
                `;
            }


            let videoHTML = "";


            if (exercise.video) {

                videoHTML = `
                    <button
                        class="video-button"
                        onclick="openVideo('${exercise.video}', '${exercise.name}')"
                    >
                        ▶ Watch Exercise
                    </button>
                `;
            }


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


    updateProgress(workout);
}


// OPEN VIDEO

function openVideo(video, name) {

    const modal =
        document.getElementById("videoModal");

    const player =
        document.getElementById("exerciseVideo");

    const title =
        document.getElementById("videoTitle");


    title.textContent = name;

    player.src = video;

    modal.classList.add("show");

    player.play().catch(() => {});
}


// CLOSE VIDEO

function closeVideo() {

    const modal =
        document.getElementById("videoModal");

    const player =
        document.getElementById("exerciseVideo");


    player.pause();

    player.src = "";

    modal.classList.remove("show");
}


// SET TOGGLE

function toggleSet(key) {

    completedSets[key] =
        !completedSets[key];


    localStorage.setItem(
        "completedSets",
        JSON.stringify(completedSets)
    );


    showWorkout();
}


// PROGRESS

function updateProgress(workout) {

    let total = 0;

    let completed = 0;

    const today = getToday();


    workout.exercises.forEach(
        (exercise, exerciseIndex) => {

            total += exercise.sets;


            for (
                let set = 1;
                set <= exercise.sets;
                set++
            ) {

                const key =
                    `${today}-${exerciseIndex}-${set}`;


                if (
                    completedSets[key]
                ) {
                    completed++;
                }

            }

        }
    );


    const percentage =
        total === 0
            ? 0
            : Math.round(
                (completed / total) * 100
            );


    document.getElementById(
        "progressText"
    ).textContent =
        `${percentage}%`;


    document.getElementById(
        "progressFill"
    ).style.width =
        `${percentage}%`;


    document.getElementById(
        "setCount"
    ).textContent =
        `${completed} / ${total} sets completed`;
}


// CLOSE MODAL WHEN BACKDROP CLICKED

document.addEventListener(
    "click",
    function(event) {

        const modal =
            document.getElementById("videoModal");

        if (
            event.target === modal
        ) {
            closeVideo();
        }

    }
);


loadWorkout();
if ("serviceWorker" in navigator) {

    window.addEventListener(
        "load",
        () => {

            navigator.serviceWorker.register(
                "/service-worker.js"
            );

        }
    );

}