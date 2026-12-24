import { points, speed, TARGET } from "./pravidla.js";

const context = document.getElementById("canvas").getContext("2d");
const scoreText = document.getElementById("score");
const hint = document.getElementById("hint");
const START = 300;
let radius = START, score = 0, best = 0, running = false, last = 0;

function ring(size, color, width) {
  context.beginPath();
  context.arc(320, 320, size, 0, Math.PI * 2);
  context.strokeStyle = color;
  context.lineWidth = width;
  context.stroke();
}

function draw() {
  context.clearRect(0, 0, 640, 640);
  context.fillStyle = "#fff7d6";
  context.beginPath();
  context.arc(320, 320, 316, 0, Math.PI * 2);
  context.fill();
  ring(TARGET, "#e0457b", 22);
  ring(Math.max(radius, 1), "#1f1147", 12);
}

function end() {
  running = false;
  best = Math.max(best, score);
  hint.textContent = `Konec. Máte ${score} bodů, nejlepší pokus ${best}. Klepnutím začnete znovu.`;
}

function frame(now) {
  if (!running) return;
  radius -= (speed(score) * Math.min(now - last, 50)) / 1000;
  last = now;
  if (radius < TARGET - 30) end();
  draw();
  requestAnimationFrame(frame);
}

document.getElementById("board").addEventListener("click", () => {
  if (!running) {
    [running, score, radius, last] = [true, 0, START, performance.now()];
    hint.textContent = "Čekejte, až kruh dojede na růžový terč.";
    requestAnimationFrame(frame);
  } else {
    const gained = points(radius);
    if (gained === 0) end();
    else {
      score += gained;
      radius = START;
      hint.textContent = gained === 3 ? "Přesně!" : "Trefa.";
    }
  }
  scoreText.textContent = `Skóre ${score}`;
});
draw();
