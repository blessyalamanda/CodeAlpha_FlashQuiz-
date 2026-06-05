// ================= INIT =================
document.addEventListener("DOMContentLoaded", () => {

const API_BASE = 'http://localhost:5000/api';
let token = localStorage.getItem('token');

// ================= HEADERS =================
function getHeaders() {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}

// ================= REGISTER =================
const registerForm = document.getElementById('registerForm');

if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        const errorDiv = document.getElementById('errorMessage');
        errorDiv.textContent = "";

        if (password !== confirmPassword) {
            errorDiv.style.color = "red";
            errorDiv.textContent = "❌ Passwords do not match";
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            const data = await res.json();

            if (res.ok) {
                errorDiv.style.color = "lightgreen";
                errorDiv.textContent = "✅ Registered successfully!";

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1500);
            } else {
                errorDiv.style.color = "red";
                errorDiv.textContent = data.error || "❌ Registration failed";
            }

        } catch (err) {
            console.error(err);
            errorDiv.textContent = "❌ Server error";
        }
    });
}

// ================= LOGIN =================
const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        const errorDiv = document.getElementById('errorMessage');

        try {
            const res = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('token', data.token);
                window.location.href = "dashboard.html";
            } else {
                errorDiv.textContent = data.error || "❌ Login failed";
            }

        } catch (err) {
            console.error(err);
            alert("Server error");
        }
    });
}

// ================= DASHBOARD BUTTONS =================
const flashcardsBtn = document.getElementById('flashcardsBtn');
const quizBtn = document.getElementById('quizBtn');
const historyBtn = document.getElementById('historyBtn');
const logoutBtn = document.getElementById('logoutBtn');

if (flashcardsBtn) {
    flashcardsBtn.onclick = () => {
        window.location.href = "flashcards.html";
    };
}

if (quizBtn) {
    quizBtn.onclick = () => {
        window.location.href = "quiz.html";
    };
}

if (historyBtn) {
    historyBtn.onclick = () => {
        alert("History feature coming soon 🚀");
    };
}

if (logoutBtn) {
    logoutBtn.onclick = () => {
        localStorage.removeItem('token');
        window.location.href = "login.html";
    };
}

// ================= LOAD FLASHCARDS =================
async function loadFlashcards() {
    const container = document.getElementById('flashcardList');
    if (!container) return;

    try {
        const res = await fetch(`${API_BASE}/flashcards`, {
            headers: getHeaders()
        });

        const data = await res.json();
        container.innerHTML = "";

        data.forEach(card => {
            const div = document.createElement('div');
            div.className = "neon-card";
            div.innerHTML = `
                <h3>${card.question}</h3>
                <p>${card.answer}</p>
                <button class="btn-primary" onclick="deleteCard(${card.id})">Delete</button>
            `;
            container.appendChild(div);
        });

    } catch (err) {
        console.error(err);
    }
}

// ================= ADD FLASHCARD =================
const addForm = document.getElementById('addFlashcardForm');

if (addForm) {
    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const question = document.getElementById('question').value;
        const answer = document.getElementById('answer').value;

        try {
            const res = await fetch(`${API_BASE}/flashcards`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ question, answer })
            });

            if (res.ok) {
                alert("✅ Flashcard added");
                addForm.reset();
                loadFlashcards();
            } else {
                alert("❌ Error adding card");
            }

        } catch (err) {
            console.error(err);
        }
    });
}

// ================= DELETE =================
window.deleteCard = async function(id) {
    try {
        await fetch(`${API_BASE}/flashcards/${id}`, {
            method: 'DELETE',
            headers: getHeaders()
        });

        loadFlashcards();
    } catch (err) {
        console.error(err);
    }
};

// ================= AUTO LOAD =================
loadFlashcards();

});