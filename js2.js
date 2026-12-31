// ==========================================
// 1. UPLOAD PAGE LOGIC (runs only on index1.html)
// ==========================================
const uploadBtn = document.getElementById("uploadBtn");
const quizFile = document.getElementById("quizFile");
let filedata = [];
let inputdata = [];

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
        const parsed = JSON.parse(event.target.result);

        // Keep the original format: [question, correctAnswer, option1, option2, ...]
        const isValid =
          Array.isArray(parsed) &&
          parsed.length > 0 &&
          parsed.every((q) =>
            Array.isArray(q) &&
            q.length >= 3 &&
            q.every((value) => typeof value === "string" && value.trim() !== "")
          );

        if (!isValid) {
          alert("Wrong format! Use [[question, correctAnswer, option1, option2, ...], ...]");
          return;
        }

        filedata = parsed;
        alert(`${filedata.length} question(s) loaded!`);
      } catch (error) {
        alert("Invalid JSON file!");
      }
    };

    reader.readAsText(file);
  });
}

// ==========================================
// 1B. MANUAL QUESTION BUILDER LOGIC (runs only on index1.html)
// ==========================================
const inputsContainer = document.getElementById("inputsContainer");
const addOptionBtn = document.getElementById("addOptionBtn");
const submitBtn = document.getElementById("submitBtn");

if (inputsContainer && addOptionBtn && submitBtn) {
  let optionCount = 2; // Already have Option 1 and Option 2

  // Add a new option input box
  addOptionBtn.addEventListener("click", () => {
    optionCount++;
    const newInput = document.createElement("input");
    newInput.type = "text";
    newInput.placeholder = `Option ${optionCount}`;
    inputsContainer.appendChild(newInput);
  });

  // Collect values into a single questionArray and push it to inputdata
  submitBtn.addEventListener("click", () => {
    const inputs = inputsContainer.querySelectorAll("input");
    const questionArray = [];

    inputs.forEach((input) => {
      questionArray.push(input.value.trim());
    });

    // Validate required fields without stopping the loop accidentally
    if (questionArray[0] === "" || questionArray[1] === "") {
      alert("Please enter the question and correct answer!");
      return;
    }

    const options = questionArray.slice(2).filter((value) => value !== "");
    if (options.length < 2) {
      alert("Please enter at least two options!");
      return;
    }

    // The correct answer must also be present in the options
    const correctCount = options.filter((value) => value === questionArray[1]).length;
    if (correctCount !== 1) {
      alert("Write the correct answer exactly once in the option boxes!");
      return;
    }

    const finalQuestion = [questionArray[0], questionArray[1], ...options];
    inputdata.push(finalQuestion);
    console.log("Added! Current inputdata:", inputdata);

    // Clear inputs so the user can type the next question
    inputs.forEach((input) => (input.value = ""));
  });
}

// ==========================================
// 2. TIME CONVERSION AND GENERATE QUIZ
// ==========================================
function timeToSeconds(timeStr) {
  if (!timeStr) return 0;
  const parts = timeStr.split(":").map(Number);
  const hours = parts[0] || 0;
  const minutes = parts[1] || 0;
  const seconds = parts[2] || 0;
  return hours * 3600 + minutes * 60 + seconds;
}

// Keep the original function name because index1.html calls genera()
function genera() {
  let mainfile = [...filedata, ...inputdata];

  if (mainfile.length === 0) {
    alert("Please upload a JSON file or add at least one question first!");
    return;
  }

  // Check the selected timer mode ("per" or "all")
  const selectedModeEl = document.querySelector('input[name="time"]:checked');
  const timeMode = selectedModeEl ? selectedModeEl.value : "per";

  const timeInput = document.getElementById("timeip");
  const totalSeconds = timeToSeconds(timeInput ? timeInput.value : "");

  if (totalSeconds <= 0) {
    alert("Please enter a valid quiz time!");
    return;
  }

  sessionStorage.setItem("mainfile", JSON.stringify(mainfile));
  sessionStorage.setItem("timeMode", timeMode);
  sessionStorage.setItem("quizTimeSeconds", totalSeconds);

  window.location.href = "quiz.html";
}

// ==========================================
// 3. QUIZ PAGE LOGIC (runs only on quiz.html)
// ==========================================
const popup = document.getElementById("popup");
const quizContainer = document.getElementById("show_quizz");
let corr = 0;

// Fisher-Yates shuffle
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

if (quizContainer) {
  const savedData = sessionStorage.getItem("mainfile");
  const quizData = savedData ? JSON.parse(savedData) : null;
  const timeMode = sessionStorage.getItem("timeMode") || "per";
  const quizTimeSeconds = Number(sessionStorage.getItem("quizTimeSeconds")) || 30;

  const progressBar = document.querySelector(".progressbarS");
  const timeDisplay = document.querySelector(".time");
  const nextBtn = document.getElementById("nxt");
  const markNextBtn = document.getElementById("marknxt");

  let timerInterval = null;
  let currentIndex = 0;
  let questionLocked = false;
  let markedQuestions = [];

  function formatTime(sec) {
    const hrs = String(Math.floor(sec / 3600)).padStart(2, "0");
    const mins = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
    const secs = String(sec % 60).padStart(2, "0");
    return `${hrs}:${mins}:${secs}`;
  }

  function startTimer(duration, onTimeUp) {
    clearInterval(timerInterval);
    let remaining = duration;

    if (timeDisplay) timeDisplay.textContent = formatTime(remaining);
    if (progressBar) progressBar.style.width = "100%";

    timerInterval = setInterval(() => {
      remaining--;

      if (remaining <= 0) {
        clearInterval(timerInterval);
        if (timeDisplay) timeDisplay.textContent = "00:00:00";
        if (progressBar) progressBar.style.width = "0%";
        onTimeUp();
        return;
      }

      if (timeDisplay) timeDisplay.textContent = formatTime(remaining);
      const percent = (remaining / duration) * 100;
      if (progressBar) progressBar.style.width = `${percent}%`;
    }, 1000);
  }

  if (!quizData || !Array.isArray(quizData) || quizData.length === 0) {
    alert("No quiz data found! Redirecting to upload page.");
    window.location.href = "index1.html";
  } else {
    const totalQues = quizData.length;

    function finishQuiz() {
      clearInterval(timerInterval);
      if (popup) popup.classList.remove("show", "right", "wrong");
      quizContainer.innerHTML = `
        <div class="quiz-box">
          <h2>Quiz Complete!</h2>
          <p>You scored ${corr} out of ${totalQues}.</p>
        </div>
        <br><br>
        <button onclick="window.location.href='index1.html'">back to home</button>
      `;
    }

    function generating(i) {
      currentIndex = i;
      questionLocked = false;

      if (i >= totalQues) {
        finishQuiz();
        return;
      }

      // Restart timer for every question only in "per" mode
      if (timeMode === "per") {
        startTimer(quizTimeSeconds, () => {
          if (questionLocked) return;
          questionLocked = true;
          generating(i + 1);
        });
      }

      const curr = quizData[i];
      quizContainer.innerHTML = "";

      const quizBox = document.createElement("div");
      quizBox.className = "quiz-box";

      // Question
      const questionDiv = document.createElement("div");
      questionDiv.className = "question";
      const h2 = document.createElement("h2");
      h2.textContent = `${i + 1}. ${curr[0]}`;
      questionDiv.appendChild(h2);

      // Options: correct answer and other options, shuffled
      const optionsDiv = document.createElement("div");
      optionsDiv.className = "options";
      const options = shuffle([...new Set(curr.slice(1))]);

      options.forEach((option) => {
        const optionEl = document.createElement("div");
        optionEl.className = "option";
        optionEl.textContent = option;
        optionEl.addEventListener("click", () => check(option, i));
        optionsDiv.appendChild(optionEl);
      });

      quizBox.appendChild(questionDiv);
      quizBox.appendChild(optionsDiv);
      quizContainer.appendChild(quizBox);
    }

    function check(value, i) {
      // Prevent double-clicks and duplicate score increments
      if (questionLocked || i !== currentIndex) return;
      questionLocked = true;

      const optionsDiv = document.querySelector(".options");
      if (optionsDiv) optionsDiv.style.pointerEvents = "none";

      if (timeMode === "per") clearInterval(timerInterval);

      const answer = quizData[i][1];
      if (popup) {
        const messageEl = popup.querySelector(".message");
        popup.classList.remove("right", "wrong", "hidden");
        popup.classList.add("show");

        if (value === answer) {
          corr++;
          messageEl.textContent = "Right!";
          popup.classList.add("right");
        } else {
          messageEl.textContent = `Wrong! Correct answer: ${answer}`;
          popup.classList.add("wrong");
        }
      } else if (value === answer) {
        corr++;
      }

      setTimeout(() => {
        if (popup) popup.classList.remove("show", "right", "wrong");
        generating(i + 1);
      }, 2500);
    }

    // Skip / Next button
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (questionLocked) return;
        questionLocked = true;
        if (timeMode === "per") clearInterval(timerInterval);
        generating(currentIndex + 1);
      });
    }

    // Mark & Next button
    if (markNextBtn) {
      markNextBtn.addEventListener("click", () => {
        if (questionLocked) return;
        markedQuestions.push(currentIndex + 1);
        questionLocked = true;
        if (timeMode === "per") clearInterval(timerInterval);
        generating(currentIndex + 1);
      });
    }

    // Start one timer for the whole quiz in "all" mode
    if (timeMode === "all") {
      startTimer(quizTimeSeconds, () => {
        alert("Time's up!");
        finishQuiz();
      });
    }

    generating(currentIndex);
  }
}
