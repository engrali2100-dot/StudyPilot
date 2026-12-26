
document.addEventListener("DOMContentLoaded", function() {

    const examForm = document.getElementById("exam-form");
    const examList = document.getElementById("exam-list");
    if (!examForm || !examList) return;

    const subjectInput = document.getElementById("exam-subject");
    const nameInput = document.getElementById("exam-name");
    const dateInput = document.getElementById("exam-date");
const timeInput = document.getElementById("exam-time");

    const STORAGE_KEY = "studyPilotExams";

    let exams = [];

    // LOAD SAVED EXAMS
    try {
        const savedExams = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        if (Array.isArray(savedExams)) {
            exams = savedExams.filter(function(exam) {
                return (
                    exam &&
                    typeof exam.id === "string" &&
                    typeof exam.subject === "string" &&
                    typeof exam.name === "string" &&
                    typeof exam.date === "string" &&
                    !isNaN(new Date(exam.date).getTime())
                );
            });
        }
    } catch (error) {
        exams = [];
    }

    // SAVE EXAMS
    function saveExams() {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(exams)
        );
    }

    // DISPLAY DAYS AND HOURS
    function getCountdown(examDate) {

        const difference =
            new Date(examDate).getTime() - Date.now();

        if (difference <= 0) {
            return "Exam time reached";
        }

        const totalHours = Math.floor(
            difference / (1000 * 60 * 60)
        );

        const days = Math.floor(totalHours / 24);
        const hours = totalHours % 24;

        return days + " days · " + hours + " hours";
    }

    // DISPLAY ALL EXAMS
    function displayExams() {

        examList.textContent = "";

        exams.sort(function(a, b) {
            return new Date(a.date) - new Date(b.date);
        });

        if (exams.length === 0) {

            const message = document.createElement("p");
            message.className = "no-exams";
            message.textContent =
                "No exams added yet. Add your first exam!";

            examList.appendChild(message);
            return;
        }

        exams.forEach(function(exam) {

            const card = document.createElement("div");
            card.className = "exam-card";

            const subject = document.createElement("h3");
            subject.textContent = exam.subject;

            const examName = document.createElement("p");
            examName.className = "exam-name";
            examName.textContent = exam.name;

            const date = document.createElement("p");
            date.className = "exam-date-display";
            date.textContent = new Date(exam.date)
                .toLocaleString();

            const countdown = document.createElement("p");
            countdown.className = "exam-time-left";
            countdown.textContent = getCountdown(exam.date);

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-exam";
            deleteButton.textContent = "Delete Exam";

            deleteButton.addEventListener("click", function() {

                exams = exams.filter(function(item) {
                    return item.id !== exam.id;
                });

                saveExams();
                displayExams();
            });

            card.appendChild(subject);
            card.appendChild(examName);
            card.appendChild(date);
            card.appendChild(countdown);
            card.appendChild(deleteButton);

            examList.appendChild(card);
        });
    }

    // ADD A NEW EXAM
examForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const subject = subjectInput.value.trim();
    const name = nameInput.value.trim();
    const date = dateInput.value;
    const time = timeInput.value;

    if (!subject || !name || !date || !time) {
        alert("Please fill in all exam details.");
        return;
    }

    const examDate = new Date(date + "T" + time);

    if (isNaN(examDate.getTime())) {
        alert("Please enter a valid exam date and time.");
        return;
    }

    if (examDate.getTime() <= Date.now()) {
        alert("Please choose a future date and time.");
        return;
    }

    const newExam = {
        id: Date.now().toString() +
            Math.random().toString(36).slice(2),

        subject: subject,
        name: name,
        date: examDate.toISOString()
    };

    exams.push(newExam);

    saveExams();
    displayExams();

    examForm.reset();
});

    // INITIAL DISPLAY
    displayExams();

    // UPDATE THE COUNTDOWN EVERY MINUTE.
    // Only days and hours are displayed.
   setInterval(displayExams, 60 * 60 * 1000);

});
