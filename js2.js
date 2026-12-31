// ==========================================
// 1. UPLOAD PAGE LOGIC (runs only on index.html)
// ==========================================
const uploadBtn = document.getElementById("uploadBtn");
const quizFile = document.getElementById("quizFile");

if (uploadBtn && quizFile) {
  uploadBtn.addEventListener("click", () => {
    const file = quizFile.files[0];

    if (!file) {
      alert("Please upload a JSON file!");
      return;
    }

    const reader = new FileReader();

    reader.onerror = function (e) {
      alert(`File error: ${e.target.error}`);
    };

    reader.onload = function (event) {
      try {
        const parsedData = JSON.parse(event.target.result);
        sessionStorage.setItem("questions", JSON.stringify(parsedData));
        window.location.href = "quiz.html";
      } catch (error) {
        alert("Invalid JSON file!");
      }
    };

    reader.readAsText(file);
  });
}

// ==========================================
// 2. QUIZ PAGE LOGIC (runs only on quiz.html)
// ==========================================

const quizContainer = document.getElementById("show_quizz");
let corr = 0; // Use 'let' so it can be incremented

if (quizContainer) {
  const savedData = sessionStorage.getItem("questions");
  const quizData = savedData ? JSON.parse(savedData) : null;

  if (!quizData) {
    alert("No quiz data found! Redirecting to upload page.");
    window.location.href = "index1.html";
  } else {
    const totalQues = Object.keys(quizData).length;
    let currentIndex = 0;

    function generating(i) {
      // Check if the quiz is finished
      if (i >= totalQues) {
       quizContainer.innerHTML = `
  <div class="quiz-box">
    <h2>Quiz Complete!</h2>
    <p>You scored ${corr} out of ${totalQues}.</p>
  </div>
  <br>
  <br>
  <button onclick="window.location.href='index1.html'">back to home</button>
`;


        return corr;
      }

      const curr = quizData[i]; // [question, opt1, opt2, opt3, opt4, answer]
      quizContainer.innerHTML = "";

      const quizBox = document.createElement("div");
      quizBox.className = "quiz-box";

      // Question
      const questionDiv = document.createElement("div");
      questionDiv.className = "question";
      const h2 = document.createElement("h2");
      h2.textContent = `${i + 1}. ${curr[0]}`;
      questionDiv.appendChild(h2);

      // Options
      const optionsDiv = document.createElement("div");
      optionsDiv.className = "options";

      for (let j = 1; j <= 4; j++) {
        const optionEl = document.createElement("div");
        optionEl.className = "option";
        optionEl.textContent = curr[j]; 
        optionEl.addEventListener("click", () => check(curr[j], i));
        optionsDiv.appendChild(optionEl);
      }

      quizBox.appendChild(questionDiv);
      quizBox.appendChild(optionsDiv);
      quizContainer.appendChild(quizBox);
    }

    function check(value, i) {
      const b = quizData[i];
      if (value === b[5]) {
        alert("Correct!");
        corr++;
      } else {
        alert(`Incorrect! The right answer was: ${b[5]}`);
      }
      generating(i + 1); 
    }

    generating(currentIndex);
  }
}
