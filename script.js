// --- Database of Reasons ---
const messages = [
    "Sree, I love the way you laugh at your own jokes.",
    "Remember that night we walked until the sun came up?",
    "You have this incredible ability to make everything feel like home.",
    "I love the way your eyes light up when you talk about your passions.",
    "Your kindness is the most beautiful thing I've ever seen.",
    "I cherish every quiet moment we spend just existing together.",
    "You are my favorite notification.",
    "I love the way you look at the world, always finding the magic.",
    "Even your flaws are perfect to me.",
    "I never knew I could love someone this much until I met you.",
    "You're the melody my heart constantly hums.",
    "I love how we don't even need to speak to understand each other.",
    "You make the ordinary moments feel extraordinary.",
    "My favorite place in the world is right next to you.",
    "You inspire me to be a better person every single day.",
    "I love the way you say my name.",
    "Thank you for being my safe space.",
    "I still get butterflies when I see you.",
    "You are the best plot twist in the story of my life.",
    "I love you more today than yesterday, but less than tomorrow.",
    "When I'm with you, the rest of the world just fades away.",
    "You have the most infectious smile I've ever known.",
    "I love the sound of your voice, especially when you're sleepy.",
    "You understand me in ways nobody else ever has.",
    "Every day with you is a new adventure.",
    "I love the way you passionately defend the things you care about.",
    "You make me feel incredibly lucky just to know you.",
    "I love how you remember the tiny details about people.",
    "My heart is permanently synchronized with yours.",
    "You are my greatest serendipity."
];

// Dynamically generate up to 100+ unique reasons to fulfill the 'Infinite Message' requirement.
const prefixes = [
    "I adore ",
    "I'm constantly amazed by ",
    "I love ",
    "I appreciate ",
    "I will always cherish ",
    "I'm so thankful for "
];
const traits = [
    "your boundless empathy.",
    "the way your mind works.",
    "your terrible but hilarious puns.",
    "the warmth of your hugs.",
    "your fearless spirit.",
    "how deeply you care about your friends.",
    "your unique perspective on life.",
    "the way you challenge me to grow.",
    "your comforting presence.",
    "your beautiful soul.",
    "the way you always know how to make me smile.",
    "your unwavering support.",
    "the little dances you do when you eat good food.",
    "how ridiculously smart you are.",
    "your gentle nature."
];

while (messages.length < 105) {
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const randomTrait = traits[Math.floor(Math.random() * traits.length)];
    const constructedMessage = `${randomPrefix}${randomTrait}`;

    // Ensure no duplicates from auto-generation
    if (!messages.includes(constructedMessage)) {
        messages.push(constructedMessage);
    }
}

// --- DOM Elements ---
const canvas = document.getElementById('roseCanvas');
const ctx = canvas.getContext('2d');
const seedElement = document.getElementById('seed');
const messageContainer = document.getElementById('message-container');
const messageText = document.getElementById('message-text');
const btnTellMeMore = document.getElementById('tell-me-more');

let width, height;
let isBlooming = false;
let theta = 0;

// Rose Curve Parameters: r = cos(k * theta)
const n = 6;
const d = 7;
const k_val = n / d;

let currentScale = 0;
let targetScale = 0;
let bloomingComplete = false;
let lastX = 0;
let lastY = 0;

// --- Initialize ---
function init() {
    resize();
    window.addEventListener('resize', resize);

    createBinaryRain();

    // Start Germination sequence
    setTimeout(startGermination, 2000);
}

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    // Transform coordinates so (0,0) is center
    ctx.translate(width / 2, height / 2);

    targetScale = Math.min(width, height) * 0.4;

    // If resized after drawing, just draw it complete
    if (bloomingComplete) {
        theta = 0;
        currentScale = targetScale;
        ctx.clearRect(-width / 2, -height / 2, width, height);
        drawInstantRose();
    }
}

// --- Background Binary Rain ---
function createBinaryRain() {
    const rainContainer = document.createElement('div');
    rainContainer.id = 'binary-rain';
    document.body.appendChild(rainContainer);

    // One drop per 25px width
    const columns = Math.floor(window.innerWidth / 25);

    for (let i = 0; i < columns; i++) {
        createDrop(rainContainer, i * 25);
    }
}

function createDrop(container, xPos) {
    const drop = document.createElement('div');
    drop.className = 'drop';
    drop.style.left = xPos + 'px';
    drop.style.animationDuration = (Math.random() * 3 + 3) + 's';
    drop.style.animationDelay = (Math.random() * 5) + 's';
    drop.innerText = Math.random() > 0.5 ? '1' : '0';

    // Periodically scramble bits
    setInterval(() => {
        drop.innerText = Math.random() > 0.5 ? '1' : '0';
    }, 150 + Math.random() * 200);

    container.appendChild(drop);
}

// --- Germination & Growth (Procedural Rose) ---
function startGermination() {
    seedElement.style.transition = 'opacity 1.5s ease';
    seedElement.style.opacity = '0';

    setTimeout(() => {
        seedElement.style.display = 'none';
        isBlooming = true;

        // Initial setup for the drawing path
        ctx.strokeStyle = 'rgba(255, 26, 85, 0.5)';
        ctx.lineWidth = 1.2;
        ctx.globalCompositeOperation = 'lighter'; // Additive blending for glow
        ctx.beginPath();
        lastX = 0;
        lastY = 0;
        ctx.moveTo(lastX, lastY);

        requestAnimationFrame(drawRose);
    }, 1500);
}

function drawRose() {
    if (!isBlooming) return;

    let pointsPerFrame = 70; // Adjust for bloom speed

    for (let i = 0; i < pointsPerFrame; i++) {
        // Slowly scale out to target size for a "growing" effect
        if (currentScale < targetScale) {
            currentScale += 0.08;
        }

        const r = currentScale * Math.cos(k_val * theta);
        const x = r * Math.cos(theta);
        const y = r * Math.sin(theta);

        ctx.lineTo(x, y);

        lastX = x;
        lastY = y;
        theta += 0.04;

        // Condition for completion: 14 * PI handles n=6, d=7 overlaps
        if (theta > 14 * Math.PI) {
            bloomingComplete = true;
            isBlooming = false;
            break;
        }
    }

    ctx.stroke();

    if (!bloomingComplete) {
        requestAnimationFrame(drawRose);
    } else {
        onBloomingComplete();
    }
}

// A fallback function to redraw the fully bloomed rose instantly on window resize
function drawInstantRose() {
    ctx.strokeStyle = 'rgba(255, 26, 85, 0.4)';
    ctx.lineWidth = 1.2;
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();

    let t = 0;
    while (t <= 14 * Math.PI) {
        const r = targetScale * Math.cos(k_val * t);
        const x = r * Math.cos(t);
        const y = r * Math.sin(t);

        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);

        t += 0.02;
    }
    ctx.stroke();
}

function onBloomingComplete() {
    // Add a pulsing glow to the canvas
    canvas.style.filter = 'drop-shadow(0 0 25px rgba(255, 26, 85, 0.9))';

    // Add subtle continuous rotation to the rose for life-like feel
    canvas.style.animation = 'spin 120s linear infinite';
    if (!document.getElementById('rose-keyframes')) {
        const style = document.createElement('style');
        style.id = 'rose-keyframes';
        style.innerHTML = `@keyframes spin { 100% { transform: rotate(360deg); } }`;
        document.head.appendChild(style);
    }

    btnTellMeMore.classList.remove('hidden');
    btnTellMeMore.classList.add('visible');

    btnTellMeMore.addEventListener('click', displayNewMessage);

    setTimeout(displayNewMessage, 1500);
}

// --- Message Typewriter Effect ---
let typewriterTimeout;
let isTyping = false;
let displayedMessages = new Set();

function displayNewMessage() {
    if (isTyping) return;

    if (displayedMessages.size >= messages.length) {
        displayedMessages.clear();
    }

    let randomIndex;
    do {
        randomIndex = Math.floor(Math.random() * messages.length);
    } while (displayedMessages.has(randomIndex));

    displayedMessages.add(randomIndex);
    const text = messages[randomIndex];

    // UI Reset
    btnTellMeMore.classList.remove('visible');
    btnTellMeMore.classList.add('hidden');

    messageContainer.classList.remove('hidden');
    messageContainer.classList.add('visible');

    messageText.textContent = '';
    messageText.classList.add('cursor');
    isTyping = true;

    typeWriter(text, 0, () => {
        isTyping = false;
        messageText.classList.remove('cursor');

        setTimeout(() => {
            btnTellMeMore.classList.remove('hidden');
            btnTellMeMore.classList.add('visible');
        }, 1200);
    });
}

function typeWriter(text, index, callback) {
    if (index < text.length) {
        messageText.textContent += text.charAt(index);

        // Randomize typing speed (30ms to 80ms) for human-like cadence
        const speed = 30 + Math.random() * 50;
        typewriterTimeout = setTimeout(() => {
            typeWriter(text, index + 1, callback);
        }, speed);
    } else {
        if (callback) callback();
    }
}

// Kickoff
window.onload = init;
