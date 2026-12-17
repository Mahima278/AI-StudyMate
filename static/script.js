// ===============================
// START LEARNING BUTTON
// ===============================
let uploadedPdfText = "";
const startBtn = document.querySelector(".start-btn");

if (startBtn) {
    startBtn.addEventListener("click", function () {
        document.getElementById("subjects").scrollIntoView({
            behavior: "smooth"
        });
    });
}


// ===============================
// SEMESTER AND SUBJECTS
// ===============================

const semesterSelect = document.getElementById("semesterSelect");
const subjectList = document.getElementById("subjectList");

const subjects = {
    "Semester 1": [
        "Kannada",
        "English",
        "Data Structures",
        "Java"
    ],

    "Semester 2": [
        "Kannada",
        "English",
        "OOP using Java",
        "Operating Systems"
    ],

    "Semester 3": [
        "DBMS",
        "Python",
        "Computer Networks",
        "Cyber Security",
        "AI"
    ],

    "Semester 4": [
        "Software Engineering",
        "Web Technology",
        "AI",
        "English"
    ],

    "Semester 5": [
        "Data Analytics",
        "Machine Learning",
        "Cloud Computing"
    ],

    "Semester 6": [
        "Data Science",
        "Project Work",
        "Elective"
    ]
};

if (semesterSelect) {

    semesterSelect.onchange = function () {

        subjectList.innerHTML = subjects[semesterSelect.value]
            .map(subject =>
                `<button class="subject-button">${subject}</button>`
            )
            .join("");
    };
}


// ===============================
// AI ASSISTANT
// ===============================

async function askAI(question) {

    const response = await fetch("/ask-ai", {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            question: question
        })
    });

    const data = await response.json();

    return data.answer;
}


async function sendQuestion() {

    const question =
        document.getElementById("aiQuestion").value;

    const answerBox =
        document.getElementById("aiAnswer");

    if (question.trim() === "") {

        answerBox.innerText =
            "Please enter a question 😊";

        return;
    }

    answerBox.innerText =
        "Thinking... 🤔";

    try {

        const answer =
            await askAI(question);

        answerBox.innerText = answer;

    } catch (error) {

        console.error("AI ERROR:", error);

        answerBox.innerText =
            "Something went wrong ❌";
    }
}


const aiAssistant =
    document.getElementById("aiAssistant");

const aiChatBox =
    document.getElementById("aiChatBox");

if (aiAssistant) {

    aiAssistant.addEventListener("click", function () {

        aiChatBox.style.display = "block";

    });
}


// ===============================
// STUDY TIMER
// ===============================

let timeLeft = 25 * 60;

let timerInterval = null;


function updateTimer() {

    const minutes =
        Math.floor(timeLeft / 60);

    const seconds =
        timeLeft % 60;

    document.getElementById("timer").innerText =
        `${minutes}:${seconds.toString().padStart(2, "0")}`;
}


function setTimer(minutes) {

    clearInterval(timerInterval);

    timerInterval = null;

    timeLeft = minutes * 60;

    updateTimer();
}


function setCustomTimer() {

    const customMinutes =
        document.getElementById("customMinutes").value;

    if (
        customMinutes === "" ||
        customMinutes <= 0
    ) {

        alert("Please enter a valid time 😊");

        return;
    }

    setTimer(Number(customMinutes));
}


function startTimer() {

    if (timerInterval) return;

    timerInterval = setInterval(function () {

        if (timeLeft > 0) {

            timeLeft--;

            updateTimer();

        } else {

            clearInterval(timerInterval);

            timerInterval = null;

            alert(
                "🎉 Study session completed! Great job!"
            );
        }

    }, 1000);
}


function pauseTimer() {

    clearInterval(timerInterval);

    timerInterval = null;
}


function resetTimer() {

    clearInterval(timerInterval);

    timerInterval = null;

    timeLeft = 25 * 60;

    updateTimer();
}


// Timer open / close

const studyTimerCard =
    document.querySelector(
        ".feature-card:has(.timer-box)"
    );

const timerBox =
    document.querySelector(".timer-box");


if (studyTimerCard && timerBox) {

    studyTimerCard.addEventListener(
        "click",
        function (event) {

            if (
                event.target.closest(".timer-box")
            ) {
                return;
            }

            if (
                timerBox.style.display === "none"
            ) {

                timerBox.style.display = "block";

            } else {

                timerBox.style.display = "none";
            }
        }
    );
}


// ===============================
// STUDY PLANNER
// ===============================

const studyPlannerCard =
    document.getElementById("studyPlannerCard");


const plannerBox =
    document.querySelector(".planner-box");


if (studyPlannerCard && plannerBox) {

    studyPlannerCard.onclick = function (event) {

        // Don't close planner when clicking
        // inside the planner

        if (
            event.target.closest(".planner-box")
        ) {
            return;
        }

        if (
            plannerBox.style.display === "none" ||
            plannerBox.style.display === ""
        ) {

            plannerBox.style.display = "block";

        } else {

            plannerBox.style.display = "none";
        }
    };
}


// ===============================
// ADD STUDY TASK
// ===============================


    
async function addTask() {
    const taskInput = document.getElementById("plannerTask");
    const result = document.getElementById("taskResult");
    const task = taskInput.value.trim();

    if (task === "") {
        result.innerText = "Please enter a topic 😊";
        return;
    }

    try {
        // Save the task
        const taskResponse = await fetch("/add-task", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ task: task })
        });

        const taskData = await taskResponse.json();

        if (!taskResponse.ok) {
            result.innerText = taskData.message || "Could not save task ❌";
            return;
        }

        // Add points using your existing route
        const pointsResponse = await fetch("/add-points", {
            method: "POST"
        });

        const pointsData = await pointsResponse.json();

        if (!pointsResponse.ok) {
            result.innerText = pointsData.message || "Task saved, but points were not added.";
            await loadTasks();
            return;
        }

        document.getElementById("points").innerText = pointsData.points;
        document.getElementById("streak").innerText = pointsData.streak + " days";
        document.getElementById("badge").innerText = pointsData.badge;

        result.innerText = "✅ " + task + " added! +10 ⭐";
        taskInput.value = "";

        await loadTasks();

    } catch (error) {
        console.error("Planner error:", error);
        result.innerText = "Something went wrong ❌";
    }
}



// ===============================
// GAMIFICATION
// ===============================

const gameCard =
    document.getElementById(
        "gamificationCard"
    );


const gameBox =
    document.querySelector(".game-box");


if (gameCard && gameBox) {

    gameCard.onclick = function (event) {

        if (
            event.target.closest(".game-box")
        ) {
            return;
        }

        if (
            gameBox.style.display === "none" ||
            gameBox.style.display === ""
        ) {

            gameBox.style.display = "block";

        } else {

            gameBox.style.display = "none";
        }
    };
}


// ===============================
// LOAD GAMIFICATION
// ===============================

async function loadGamification() {

    try {

        const response =
            await fetch("/gamification");


        const data =
            await response.json();


        if (!response.ok) {

            return;
        }


        document.getElementById("points").innerText =
            data.points;


        document.getElementById("streak").innerText =
            data.streak + " days";


        document.getElementById("badge").innerText =
            data.badge;


    } catch (error) {

        console.error(
            "Gamification error:",
            error
        );
    }
}


// ===============================
// LOGIN & REGISTER
// ===============================

function openLogin() {

    const loginBox =
        document.getElementById("loginBox");

    const registerBox =
        document.getElementById("registerBox");


    loginBox.style.display = "block";

    registerBox.style.display = "none";
}


function openRegister() {

    const loginBox =
        document.getElementById("loginBox");

    const registerBox =
        document.getElementById("registerBox");


    loginBox.style.display = "none";

    registerBox.style.display = "block";
}


function closeLogin() {

    document.getElementById(
        "loginBox"
    ).style.display = "none";
}


function closeRegister() {

    document.getElementById(
        "registerBox"
    ).style.display = "none";
}


// ===============================
// REGISTER STUDENT
// ===============================

async function registerStudent() {

    const name =
        document.getElementById(
            "registerName"
        ).value.trim();


    const email =
        document.getElementById(
            "registerEmail"
        ).value.trim();


    const password =
        document.getElementById(
            "registerPassword"
        ).value;


    if (
        name === "" ||
        email === "" ||
        password === ""
    ) {

        alert(
            "Please fill all fields 😊"
        );

        return;
    }


    try {

        const response =
            await fetch("/register", {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({

                    name: name,

                    email: email,

                    password: password

                })
            });


        const data =
            await response.json();


        alert(data.message);


        if (response.ok) {

            document.getElementById(
                "registerName"
            ).value = "";


            document.getElementById(
                "registerEmail"
            ).value = "";


            document.getElementById(
                "registerPassword"
            ).value = "";


            document.getElementById(
                "registerBox"
            ).style.display = "none";


            document.getElementById(
                "loginBox"
            ).style.display = "block";
        }


    } catch (error) {

        console.error(
            "REGISTER ERROR:",
            error
        );


        alert(
            "Something went wrong ❌ Please make sure Flask is running."
        );
    }
}


// ===============================
// LOGIN STUDENT
// ===============================

async function loginStudent() {

    const email =
        document.getElementById(
            "loginEmail"
        ).value.trim();


    const password =
        document.getElementById(
            "loginPassword"
        ).value;


    if (
        email === "" ||
        password === ""
    ) {

        alert(
            "Please enter email and password 😊"
        );

        return;
    }


    try {

        const response =
            await fetch("/login", {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({

                    email: email,

                    password: password

                })
            });


        const data =
            await response.json();


        alert(data.message);


        if (
            response.ok &&
            data.name
        ) {

            const loginButton =
                document.getElementById(
                    "loginButton"
                );


            loginButton.innerText =
                "👋 " + data.name;


            loadGamification();


            document.getElementById(
                "loginBox"
            ).style.display = "none";


            document.getElementById(
                "loginEmail"
            ).value = "";


            document.getElementById(
                "loginPassword"
            ).value = "";
        }


    } catch (error) {

        console.error(
            "LOGIN ERROR:",
            error
        );


        alert(
            "Something went wrong ❌ Please check Flask."
        );
    }
}
// ===============================
// OPEN SMART FLASHCARDS
// ===============================

const flashcardCard =
    document.getElementById("flashcardCard");

const flashcardBox =
    document.querySelector(".flashcard-box");

if (flashcardCard && flashcardBox) {

    flashcardCard.addEventListener("click", function (event) {

        if (event.target.closest(".flashcard-box")) {
            return;
        }

        if (
            flashcardBox.style.display === "none" ||
            flashcardBox.style.display === ""
        ) {
            flashcardBox.style.display = "block";
        } else {
            flashcardBox.style.display = "none";
        }
    });
}
// ===============================
// FLASHCARD SEMESTER & SUBJECT
// ===============================

const flashcardSemester =
    document.getElementById("flashcardSemester");

const flashcardSubject =
    document.getElementById("flashcardSubject");

const flashcardSubjects = {

    "Semester 1": [
        "Kannada",
        "English",
        "Data Structures",
        "Java"
    ],

    "Semester 2": [
        "Kannada",
        "English",
        "OOP using Java",
        "Operating Systems"
    ],

    "Semester 3": [
        "DBMS",
        "Python",
        "Computer Networks",
        "Cyber Security"
    ],

    "Semester 4": [
        "Software Engineering",
        "Web Technology",
        "Artificial Intelligence",
        "Probability & Statistics"
    ],

    "Semester 5": [
        "Software Engineering",
        "Computer Network Security",
        "Web Technology",
        "Data Analytics"
    ],

    "Semester 6": [
        "Data Science",
        "Machine Learning",
        "Cloud Computing",
        "Project Work"
    ]
};

if (flashcardSemester) {

    flashcardSemester.addEventListener("change", function () {

        const semester =
            flashcardSemester.value;

        flashcardSubject.innerHTML =
            '<option value="">Select Subject</option>';

        if (flashcardSubjects[semester]) {

            flashcardSubjects[semester].forEach(function (subject) {

                const option =
                    document.createElement("option");

                option.value = subject;
                option.textContent = subject;

                flashcardSubject.appendChild(option);
            });
        }
    });
}
// ===============================
// GENERATE FLASHCARD
// ===============================

async function generateFlashcard() {

    const subject =
        document.getElementById("flashcardSubject").value;

    const topic =
        document.getElementById("flashcardTopic").value.trim();

    const status =
        document.getElementById("flashcardStatus");

    const card =
        document.getElementById("flashcard");

    const question =
        document.getElementById("flashcardQuestion");

    const answer =
        document.getElementById("flashcardAnswer");

    if (subject === "" || topic === "") {
        status.innerText =
            "Please select a subject and enter a topic 😊";
        return;
    }

    status.innerText =
        "🧠 Generating your flashcard...";

    try {

        const response =
            await fetch("/generate-flashcard", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    subject: subject,
                    topic: topic
                })
            });

        const data =
            await response.json();

        if (!response.ok) {
            status.innerText =
                data.message || "Something went wrong ❌";
            return;
        }

        question.innerText =
            data.question;

        answer.innerText =
            data.answer;

        card.style.display = "block";

        document.getElementById("flipButton")
            .style.display = "inline-block";

        status.innerText =
            "✨ Flashcard generated!";

    } catch (error) {

        console.error("Flashcard error:", error);

        status.innerText =
            "Something went wrong ❌";
    }
}


async function nextFlashcard() {
    const subject =
        document.getElementById("flashcardSubject").value;

    const topic =
        document.getElementById("flashcardTopic").value.trim();

    const status =
        document.getElementById("flashcardStatus");

    const question =
        document.getElementById("flashcardQuestion");

    const answer =
        document.getElementById("flashcardAnswer");

    const card =
        document.getElementById("flashcard");

    status.innerText = "🧠 Generating a new question...";

    card.classList.remove("flipped");

    try {
        const response = await fetch("/generate-flashcard", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                subject: subject,
                topic: topic
            })
        });

        const data = await response.json();

        if (!response.ok) {
            status.innerText =
                data.message || "Something went wrong ❌";
            return;
        }

        question.innerText = data.question;
        answer.innerText = data.answer;

        status.innerText = "✨ New flashcard generated!";
    } catch (error) {
        console.error("Next flashcard error:", error);
        status.innerText = "Something went wrong ❌";
    }
}

// ===============================
// FLIP FLASHCARD
// ===============================

function flipCard() {
    const card = document.getElementById("flashcard");

    card.classList.toggle("flipped");
}

const notesCard = document.getElementById("notesCard");
const notesBox = document.querySelector(".notes-box");

if (notesCard && notesBox) {
    notesCard.addEventListener("click", function (event) {

        if (event.target.closest(".notes-box")) {
            return;
        }

        notesBox.style.display =
            notesBox.style.display === "block"
                ? "none"
                : "block";
    });
}

async function uploadNotes() {
    const fileInput = document.getElementById("notesFile");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please select a PDF file first 😊");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("language", document.getElementById("pdfLanguage").value);

    try {
        const response = await fetch("/read-pdf", {
            method: "POST",
            body: formData
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Could not read the PDF.");
            return;
        }

        let output = document.getElementById("pdfText");

        if (!output) {
            output = document.createElement("div");
            output.id = "pdfText";
            output.style.cssText =
                "margin-top:15px;padding:15px;background:#fff;" +
                "border-radius:12px;white-space:pre-wrap;" +
                "max-height:350px;overflow-y:auto;";

            document.querySelector(".notes-box").appendChild(output);
        }

            uploadedPdfText = result.text;
output.textContent = "📚 PDF Summary\n\n" + result.summary;
alert("PDF uploaded and summarized successfully! 🎉");

    } catch (error) {
        alert("Unable to connect to the server. Please try again.");
        console.error(error);
    }
}

async function askPdfQuestion() {
    if (!uploadedPdfText) {
        alert("Please upload a PDF first! 😊");
        return;
    }

    const question = document.getElementById("pdfQuestion").value.trim();

    if (!question) {
        alert("Please type a question about your PDF.");
        return;
    }

    const answerBox = document.getElementById("pdfAnswer");
    answerBox.textContent = "🤖 AI StudyMate is thinking...";

    try {
        const response = await fetch("/ask-ai", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: "Answer using ONLY the following PDF notes. If the answer is not in the notes, say so.\n\nPDF NOTES:\n" +
                    uploadedPdfText +
                    "\n\nSTUDENT QUESTION:\n" +
                    question
            })
        });

        const result = await response.json();

        if (!response.ok) {
            answerBox.textContent = result.message || "Could not get an answer.";
            return;
        }

        answerBox.textContent =
            result.answer || result.response || result.message || "No answer returned.";

    } catch (error) {
        answerBox.textContent = "Unable to connect to AI. Please try again.";
        console.error(error);
    }
}

 // ===============================
 // OPEN LEVEL-BASED QUIZ
 // ===============================

const quizCard = document.getElementById("quizCard");
const quizBox = document.querySelector(".quiz-box");

if (quizCard && quizBox) {
    quizCard.addEventListener("click", function (event) {
        if (event.target.closest(".quiz-box")) {
            return;
        }

        quizBox.style.display =
            quizBox.style.display === "block" ? "none" : "block";
    });
}

async function generateQuiz() {
    const topic = document.getElementById("quizTopic").value.trim();
    const difficulty = document.getElementById("quizDifficulty").value;
    const status = document.getElementById("quizStatus");
    const questionsBox = document.getElementById("quizQuestions");
    const resultBox = document.getElementById("quizResult");

    if (!topic) {
        status.innerText = "Please enter a topic 😊";
        return;
    }

    status.innerText = "🧠 Generating your quiz...";
    questionsBox.innerHTML = "";
    resultBox.innerHTML = "";

    try {
        const response = await fetch("/generate-quiz", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ topic, difficulty })
        });

        const data = await response.json();

        if (!response.ok) {
            status.innerText = data.message || "Quiz generation failed.";
            return;
        }

        data.questions.forEach((q, index) => {
            const item = document.createElement("div");
            item.style.cssText =
                "background:white;padding:15px;margin:12px 0;border-radius:12px;";

            const title = document.createElement("p");
            title.textContent = `${index + 1}. ${q.question}`;
            item.appendChild(title);

            q.options.forEach((option, optionIndex) => {
                const label = document.createElement("label");
                label.style.display = "block";

                const radio = document.createElement("input");
                radio.type = "radio";
                radio.name = `question-${index}`;
                radio.value = optionIndex;

                label.appendChild(radio);
                label.appendChild(document.createTextNode(" " + option));
                item.appendChild(label);
            });

            questionsBox.appendChild(item);
        });

        const submit = document.createElement("button");
        submit.textContent = "Check Answers";
        submit.type = "button";

        submit.onclick = function () {
            let score = 0;

            data.questions.forEach((q, index) => {
                const selected = document.querySelector(
                    `input[name="question-${index}"]:checked`
                );

                if (selected && Number(selected.value) === q.answer) {
                    score++;
                }
            });

            resultBox.textContent =
                `🎉 Your score: ${score} / ${data.questions.length}`;

            data.questions.forEach((q, index) => {
                const explanation = document.createElement("p");
                explanation.textContent =
                    `${index + 1}. Correct answer: ${q.options[q.answer]}. ${q.explanation}`;
                resultBox.appendChild(explanation);
            });
        };

        questionsBox.appendChild(submit);
        status.innerText = "✨ Your quiz is ready!";

    } catch (error) {
        console.error("Quiz error:", error);
        status.innerText = "Could not connect to the server. Check Flask.";
    }
}


async function loadTasks() {
    const taskList = document.getElementById("plannerTaskList");

    try {
        const response = await fetch("/get-tasks");
        const data = await response.json();

        if (!response.ok) {
            taskList.innerText = data.message || "Could not load tasks.";
            return;
        }

        taskList.innerHTML = "";

        if (data.tasks.length === 0) {
            taskList.innerText = "No study topics added yet 📚";
            return;
        }

        data.tasks.forEach(function(task) {
            const taskItem = document.createElement("div");
            taskItem.className = "planner-task-item";

            const taskText = document.createElement("span");
            taskText.innerText = "📘 " + task.task;

            if (task.completed) {
                taskText.style.textDecoration = "line-through";
            }

            taskItem.appendChild(taskText);

            if (!task.completed) {
                const completeButton = document.createElement("button");
                completeButton.innerText = "✅ Complete";
                completeButton.onclick = function() {
                    completeTask(task.id);
                };
                taskItem.appendChild(completeButton);
            } else {
                const completedLabel = document.createElement("span");
                completedLabel.innerText = " ✔ Completed";
                taskItem.appendChild(completedLabel);
            }

            const deleteButton = document.createElement("button");
            deleteButton.innerText = "🗑️ Delete";
            deleteButton.onclick = function() {
                deleteTask(task.id);
            };

            taskItem.appendChild(deleteButton);
            taskList.appendChild(taskItem);
        });

    } catch (error) {
        console.error("Loading tasks error:", error);
        taskList.innerText = "Could not load study topics.";
    }
}

async function completeTask(taskId) {
    try {
        const response = await fetch("/complete-task", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                task_id: taskId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Could not complete task.");
            return;
        }

        document.getElementById("taskResult").innerText =
            "🎉 Task completed!";

        await loadTasks();

    } catch (error) {
        console.error("Complete task error:", error);
        alert("Something went wrong.");
    }
}


async function deleteTask(taskId) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {
        const response = await fetch("/delete-task", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                task_id: taskId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Could not delete task.");
            return;
        }

        document.getElementById("taskResult").innerText =
            "🗑️ Task deleted!";

        await loadTasks();

    } catch (error) {
        console.error("Delete task error:", error);
        alert("Something went wrong.");
    }
}
