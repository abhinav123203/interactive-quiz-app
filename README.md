Dynamic Quiz Generator (v2.0.0)

A lightweight, responsive, browser-based quiz web application built with vanilla HTML, CSS, and JavaScript. Upload a custom .json question bank, build questions manually on the spot, set flexible timers, and test your knowledge with shuffled options and instant feedback.

✨ Features

JSON File Upload: Load quizzes directly from a local .json file with built-in format validation.

Manual Question Builder: Create questions directly in the browser with dynamically expandable option fields (+ Add Option).

Combined Quiz Sources: Seamlessly merge questions from an uploaded JSON file and manually created questions into a single quiz session.

Flexible Timer Modes:

Per Question: Resets the countdown timer for every question.

Whole Quiz: One continuous timer for the entire quiz.

Live Progress Bar & Countdown: Visual timer bar and HH:MM:SS readout.

Shuffled Options: Uses the Fisher-Yates shuffle algorithm so answer positions are randomized every time.

Animated Feedback Popups: Non-blocking slide-up banner showing right/wrong feedback with the correct answer.

Navigation Controls: Includes Next and Mark & Next buttons, plus double-click protection.

Responsive Dark UI: Styled with an animated gradient backdrop and clean card layout that works on desktop and mobile.

📄 JSON File Format (v2.0.0)

Each question is an array where the first item is the question, the second item is the correct answer, and the remaining items are the options:

[
  ["What is the capital of France?", "Paris", "Paris", "London", "Berlin", "Madrid"],
  ["Which language runs in a web browser?", "JavaScript", "Java", "C", "Python", "JavaScript"]
]


Note: Each question must be an array with at least 3 non-empty strings: [question, correctAnswer, option1, option2, ...].

🚀 Getting Started

Clone or download this repository.

Make sure all 4 files are in the same folder:

index1.html (Upload & Question Builder page)

quiz.html (Quiz player page)

js2.js (App logic)

style.css (Styling)

Open index1.html in any modern web browser.

Upload a .json file, add questions manually (or both), choose your timer settings, and click Generate Quiz.

📋 Version History

v2.0.0

Added manual question builder with dynamic option inputs.

Updated JSON structure to [question, correctAnswer, ...options] with strict validation.

Added per-question and whole-quiz timer modes with a live progress bar.

Added Fisher-Yates option shuffling and double-click locking.

Replaced browser alert() popups during the quiz with animated slide-up feedback banners.

Added Next and Mark & Next buttons.

v1.0.0

Initial release with JSON file upload, sessionStorage handoff, basic quiz playback, and responsive dark UI.

🗺️ Planned Features

Review screen for Marked Questions at the end of the quiz.

Export manually created questions to a downloadable .json file.

©️ License

© 2026 Abhinav Kumar. All rights reserved.
