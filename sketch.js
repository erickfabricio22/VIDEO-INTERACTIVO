let handPose;
let video;
let hands = [];

// =============================
// ABECEDARIO
// =============================
let alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
let currentIndex = 0;
let currentLetter = alphabet[currentIndex];

// Texto escrito
let writtenText = "";

// =============================
// ESTADOS DE LA MANO
// =============================
let handOpen = false;
let prevHandOpen = false;

let pinchGesture = false;
let prevPinchGesture = false;

// Configuración
const OPEN_THRESHOLD = 4;
const CLOSED_THRESHOLD = 1;

function preload() {
  handPose = ml5.handPose();
}

function setup() {
  // 🔥 CANVAS MÁS GRANDE
  createCanvas(960, 720);

  video = createCapture(VIDEO);
  video.size(960, 720);
  video.hide();

  handPose.detectStart(video, gotHands);

  textAlign(CENTER, CENTER);
  textFont("Helvetica");
}

function draw() {
  // 🔥 VIDEO A PANTALLA COMPLETA
  image(video, 0, 0, width, height);

  let fingers = countAllFingers();

  // =============================
  // DETECTAR MANO ABIERTA
  // =============================
  if (fingers >= OPEN_THRESHOLD) {
    handOpen = true;
  } else if (fingers <= CLOSED_THRESHOLD) {
    handOpen = false;
  }

  // Cerrar → abrir = avanzar
  if (!prevHandOpen && handOpen) {
    nextLetter();
  }

  prevHandOpen = handOpen;

  // =============================
  // DETECTAR PINZA
  // =============================
  pinchGesture = detectPinch();

  if (!prevPinchGesture && pinchGesture) {
    previousLetter();
  }

  prevPinchGesture = pinchGesture;

  drawUI();
}

// =============================
// DETECTAR PINZA
// =============================
function detectPinch() {
  if (hands.length === 0) return false;

  let hand = hands[0];
  let d = dist(
    hand.thumb_tip.x,
    hand.thumb_tip.y,
    hand.index_finger_tip.x,
    hand.index_finger_tip.y
  );

  return d < 40;
}

// =============================
// CONTAR DEDOS
// =============================
function countAllFingers() {
  let total = 0;
  for (let hand of hands) {
    total += countFingersOneHand(hand);
  }
  return total;
}

function countFingersOneHand(hand) {
  let fingers = [
    hand.thumb_tip,
    hand.index_finger_tip,
    hand.middle_finger_tip,
    hand.ring_finger_tip,
    hand.pinky_finger_tip
  ];

  let count = 0;
  for (let finger of fingers) {
    let d = dist(
      finger.x,
      finger.y,
      hand.wrist.x,
      hand.wrist.y
    );
    if (d > 90) count++;
  }
  return count;
}

// =============================
// LETRAS
// =============================
function nextLetter() {
  currentIndex++;
  if (currentIndex >= alphabet.length) currentIndex = 0;
  currentLetter = alphabet[currentIndex];
}

function previousLetter() {
  currentIndex--;
  if (currentIndex < 0) currentIndex = alphabet.length - 1;
  currentLetter = alphabet[currentIndex];
}

// =============================
// TECLADO
// =============================
function keyPressed() {
  if (key === ' ') writtenText += currentLetter;
  if (keyCode === ENTER) writtenText += " ";

  if (keyCode === ESCAPE) {
    writtenText = "";
    currentIndex = 0;
    currentLetter = alphabet[currentIndex];
  }

  if (keyCode === BACKSPACE) {
    writtenText = writtenText.slice(0, -1);
  }
}

// =============================
// UI
// =============================
function drawUI() {
  // Barra superior
  fill(0, 0, 0, 160);
  rect(0, 0, width, 100);

  // Texto escrito
  fill(255);
  textSize(24);
  textAlign(LEFT, CENTER);
  text(writtenText, 20, 50);

  // Letra actual
  textAlign(CENTER, CENTER);
  textSize(160);
  text(currentLetter, width / 2, height / 2);

  // Instrucciones
  textSize(16);
  fill(0, 220, 200);
  text(
    "Abrir mano: avanzar | Pinza (índice + pulgar): retroceder | ESPACIO: escribir | ENTER: espacio | ESC: reiniciar",
    width / 2,
    height - 25
  );
}

function gotHands(results) {
  hands = results;
}
