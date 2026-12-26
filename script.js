
const form = document.getElementById("taskForm");

const taskList = document.getElementById("taskList");

const message = document.getElementById("message");


// Fetch assignments from database

async function loadTasks() {

    try {

        const response = await fetch("/api/tasks");

        if (!response.ok) {
            throw new Error("Unable to fetch assignments");
        }

        const tasks = await response.json();

        displayTasks(tasks);

        updateDashboard(tasks);

    } catch (error) {

        message.textContent = error.message;

    }
}


// Display assignments

function displayTasks(tasks) {

    taskList.innerHTML = "";

    const filter = document.getElementById("filterTasks").value;

    const filteredTasks = tasks.filter(task => {

        if (filter === "Pending") {
            return !task.completed;
        }

        if (filter === "Completed") {
            return Boolean(task.completed);
        }

        return true;

    });


    if (filteredTasks.length === 0) {

        taskList.innerHTML =
            '<p class="empty">No assignments found.</p>';

        return;

    }


    filteredTasks.forEach(task => {

        const div = document.createElement("div");

        div.className = task.completed ? "task done" : "task";


        const info = document.createElement("div");

        info.className = "task-info";


        const title = document.createElement("h3");

        title.textContent = task.title;


        const details = document.createElement("p");

        details.textContent =
            task.subject + " | Due: " +
            task.due_date + " | Priority: " +
            task.priority;


        info.append(title, details);


        const actions = document.createElement("div");

        actions.className = "task-actions";


        const completeButton = document.createElement("button");

        completeButton.textContent =
            task.completed ? "Undo" : "Complete";

        completeButton.onclick = () => {

            updateTask(task.id, !Boolean(task.completed));

        };


        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete";

        deleteButton.onclick = () => {

            deleteTask(task.id);

        };


        actions.append(completeButton, deleteButton);

        div.append(info, actions);

        taskList.appendChild(div);

    });

}


// Update dashboard counts

function updateDashboard(tasks) {

    document.getElementById("totalTasks").textContent =
        tasks.length;

    document.getElementById("pendingTasks").textContent =
        tasks.filter(task => !task.completed).length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(task => Boolean(task.completed)).length;

}


// Add new assignment

form.addEventListener("submit", async function(event) {

    event.preventDefault();


    const task = {

        title: document.getElementById("taskTitle").value.trim(),

        subject: document.getElementById("subject").value.trim(),

        dueDate: document.getElementById("dueDate").value,

        priority: document.getElementById("priority").value

    };


    try {

        const response = await fetch("/api/tasks", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(task)

        });


        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to add assignment");
        }


        form.reset();

        message.textContent = "Assignment added successfully!";

        await loadTasks();

    } catch (error) {

        message.textContent = error.message;

    }

});


// Complete or undo assignment

async function updateTask(id, completed) {

    try {

        const response = await fetch("/api/tasks/" + id, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                completed: completed
            })

        });


        if (!response.ok) {
            throw new Error("Unable to update assignment");
        }

        await loadTasks();

    } catch (error) {

        message.textContent = error.message;

    }

}


// Delete assignment

async function deleteTask(id) {

    if (!confirm("Are you sure you want to delete this assignment?")) {
        return;
    }


    try {

        const response = await fetch("/api/tasks/" + id, {

            method: "DELETE"

        });


        if (!response.ok) {
            throw new Error("Unable to delete assignment");
        }


        message.textContent = "Assignment deleted successfully!";

        await loadTasks();

    } catch (error) {

        message.textContent = error.message;

    }

}


// Filter assignments

document.getElementById("filterTasks").addEventListener(
    "change",
    loadTasks
);


// Load assignments when page opens

loadTasks();
