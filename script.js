// Állapotváltozók
let questions = [];
let currentQuestionIndex = 0;
let score = 0;

// DOM elemek
const loadingSection = document.getElementById('loading-section');
const quizSection = document.getElementById('quiz-section');
const resultSection = document.getElementById('result-section');
const questionText = document.getElementById('question-text');
const btnTrue = document.getElementById('btn-true');
const btnFalse = document.getElementById('btn-false');
const btnRestart = document.getElementById('btn-restart');
const currentQSpan = document.getElementById('current-q');
const totalQSpan = document.getElementById('total-q');
const scoreSpan = document.getElementById('score');
const finalScoreSpan = document.getElementById('final-score');
const finalTotalSpan = document.getElementById('final-total');
const percentageText = document.getElementById('percentage-text');
const feedback = document.getElementById('feedback');

// Fájl automatikus beolvasása betöltéskor
document.addEventListener("DOMContentLoaded", () => {
    fetch('questions.csv')
        .then(response => {
            if (!response.ok) {
                throw new Error('A fájlt nem sikerült elérni.');
            }
            // Mivel a fájl lehet speciális karaktereket tartalmaz, a böngésző utf-8-ként kezeli
            return response.text(); 
        })
        .then(text => {
            processCSV(text);
        })
        .catch(error => {
            console.error('Hiba a fájl beolvasásakor:', error);
            loadingSection.innerHTML = `<span style="color:red; font-weight:bold;">Hiba történt a questions.csv beolvasásakor!</span><br><br>
            <i>Győződj meg róla, hogy a fájl a megfelelő mappában van, és <b>webszerverről</b> futtatod a kódot (pl. Live Server kiegészítővel), nem pedig simán dupla kattintással a fájlra!</i>`;
        });
});

// CSV feldolgozása
function processCSV(text) {
    questions = [];
    const lines = text.split('\n');
    
    // Kezdjük 1-től, hogy kihagyjuk a fejlécet (Kérdés,Válasz,Forrás...)
    for (let i = 1; i < lines.length; i++) {
        let line = lines[i].trim();
        if (!line) continue;

        // Okos daraboló: csak azokon a vesszőkön vág, amik nincsenek idézőjelen belül
        let columns = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
        
        if (columns.length >= 2) {
            // Idézőjelek eltávolítása és felesleges szóközök levágása
            let question = columns[0].replace(/^"|"$/g, '').trim();
            let answerStr = columns[1].replace(/^"|"$/g, '').trim().toLowerCase();
            
            let isTrue = null;
            if (answerStr === 'igaz') isTrue = true;
            else if (answerStr === 'hamis') isTrue = false;

            if (isTrue !== null && question.length > 0) {
                questions.push({
                    text: question,
                    correctAnswer: isTrue
                });
            }
        }
    }

    if (questions.length > 0) {
        // Megkeverjük a kérdéseket
        questions.sort(() => Math.random() - 0.5);
        startQuiz();
    } else {
        loadingSection.innerHTML = "<span style='color:red;'>Nem sikerült érvényes kérdéseket találni a fájlban. Ellenőrizd a formátumot!</span>";
    }
}

// Kvíz elindítása
function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    
    loadingSection.classList.add('hidden');
    resultSection.classList.add('hidden');
    quizSection.classList.remove('hidden');
    btnRestart.classList.remove('hidden');
    
    totalQSpan.textContent = questions.length;
    updateUI();
}

// Kérdés megjelenítése
function updateUI() {
    const currentQ = questions[currentQuestionIndex];
    questionText.textContent = currentQ.text;
    currentQSpan.textContent = currentQuestionIndex + 1;
    scoreSpan.textContent = score;
    feedback.classList.add('hidden'); // Előző visszajelzés elrejtése
}

// Válasz kezelése
function handleAnswer(userAnswer) {
    const currentQ = questions[currentQuestionIndex];
    
    if (userAnswer === currentQ.correctAnswer) {
        score++;
        showFeedback(true);
    } else {
        showFeedback(false);
    }

    scoreSpan.textContent = score;

    // Késleltetett továbblépés, hogy látszódjon a visszajelzés
    setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < questions.length) {
            updateUI();
        } else {
            endQuiz();
        }
    }, 600);
}

// Visszajelzés mutatása (Helyes/Helytelen)
function showFeedback(isCorrect) {
    feedback.classList.remove('hidden', 'feedback-correct', 'feedback-wrong');
    if (isCorrect) {
        feedback.textContent = "Helyes válasz!";
        feedback.classList.add('feedback-correct');
    } else {
        feedback.textContent = "Helytelen válasz!";
        feedback.classList.add('feedback-wrong');
    }
}

// Kvíz vége
function endQuiz() {
    quizSection.classList.add('hidden');
    resultSection.classList.remove('hidden');
    
    finalScoreSpan.textContent = score;
    finalTotalSpan.textContent = questions.length;
    
    const percentage = Math.round((score / questions.length) * 100);
    percentageText.textContent = `Teljesítmény: ${percentage}%`;
}

// Eseménykezelők a gombokhoz
btnTrue.addEventListener('click', () => handleAnswer(true));
btnFalse.addEventListener('click', () => handleAnswer(false));

// Újrakezdés gomb bárhonnan
btnRestart.addEventListener('click', () => {
    if (questions.length > 0) {
        // Újrakeverjük a kérdéseket az új körre
        questions.sort(() => Math.random() - 0.5);
        startQuiz();
    }
});