const scrollContainer = document.getElementById('scroll-container');
const mainTerminal = document.getElementById('main-terminal');
const outputArea = document.getElementById('output-area');
const blackoutOverlay = document.getElementById('blackout-overlay');
const centeredTextOverlay = document.getElementById('centered-text-overlay');
const glitchTextMain = document.getElementById('glitch-text-main');
const cherryBlossoms = document.getElementById('cherry-blossoms');
const promptArea = document.getElementById('prompt-area');
const userInputDisplay = document.getElementById('user-input');
const loadingBarContainer = document.getElementById('loading-bar-container');
const loadingBar = document.getElementById('loading-bar');
const loadingText = document.getElementById('loading-text');

// Audio and Pause state
const bgMusic = document.getElementById('bg-music');
const keySound = document.getElementById('key-sound');
const logosBtn = document.getElementById('logos-btn');
const musicBtn = document.getElementById('music-btn');

let isAwaitingInput = false;
let userDecisionFn = null;
let isPaused = false;
let currentBaseTitle = "The Narrative";

// Start background Title Glitch effect
function startTitleGlitch() {
    const chars = '!<>-_\\/[]{}—=+*^?#_';
    setInterval(() => {
        if (isPaused) return; 
        if (Math.random() > 0.85) {
            let glitchTitle = "";
            for (let i = 0; i < currentBaseTitle.length; i++) {
                if (currentBaseTitle[i] === " ") glitchTitle += " ";
                else if (Math.random() > 0.8) glitchTitle += chars[Math.floor(Math.random() * chars.length)];
                else glitchTitle += currentBaseTitle[i];
            }
            document.title = glitchTitle;
            setTimeout(() => { if(!isPaused) document.title = currentBaseTitle; }, 150); 
        } else {
            document.title = currentBaseTitle;
        }
    }, 200);
}
startTitleGlitch();

// Play typing sound, lowered volume slightly
keySound.volume = 0.5;
function playKeySound() {
    // Cloning allows overlapping sounds if typing very fast
    const clone = keySound.cloneNode(true);
    clone.volume = 0.5;
    clone.play().catch(()=>{});
}

// Pause/Resume Logic
logosBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // prevent triggering the main 'once' click hook below
    if (document.body.getAttribute('data-started') !== 'true') return;
    
    isPaused = !isPaused;
    if (isPaused) {
        logosBtn.classList.add('paused');
        bgMusic.pause();
        musicBtn.innerText = '▶'; // update UI
    } else {
        logosBtn.classList.remove('paused');
        bgMusic.play().catch(()=>{});
        musicBtn.innerText = '⏸'; // update UI
    }
});

// Explicit Music Player Toggle
musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (bgMusic.paused) {
        bgMusic.play().catch(()=>{});
        musicBtn.innerText = '⏸';
    } else {
        bgMusic.pause();
        musicBtn.innerText = '▶';
    }
});

// Update the pause/play UI icon based on strictly if audio actually successfully started
bgMusic.addEventListener('play', () => { musicBtn.innerText = '⏸'; });
bgMusic.addEventListener('pause', () => { musicBtn.innerText = '▶'; });


function scrollToBottom() {
    scrollContainer.scrollTop = scrollContainer.scrollHeight;
}

// Utility to create pauses that respect the 'isPaused' state
async function sleep(ms) {
    let remaining = ms;
    while(remaining > 0) {
        if (isPaused) {
            await new Promise(r => setTimeout(r, 100)); // check again shortly
        } else {
            const step = Math.min(50, remaining);
            await new Promise(r => setTimeout(r, step));
            remaining -= step;
        }
    }
}

// Utility to type out text like a terminal
// Increased default delay by 20% compared to previous version (40 -> 50)
async function typeText(text, delay = 50, className = '', playSound = true) { 
    const line = document.createElement('div');
    line.className = 'log-line ' + className;
    outputArea.appendChild(line);
    
    for (let char of text) {
        // Halt typing if user hit pause
        while (isPaused) {
            await new Promise(r => setTimeout(r, 100));
        }

        if (char !== ' ' && playSound) playKeySound();
        line.innerHTML += char;
        scrollToBottom();
        
        await sleep(delay);
    }
    await sleep(200); // Natural pause between lines
    return line;
}

// Utility to flash words for a glitch effect
async function flashWords(element, words, targetWord, duration = 1500) {
    const interval = 80;
    const steps = duration / interval;
    let currentStep = 0;

    return new Promise(resolve => {
        const timer = setInterval(() => {
            if (isPaused) return; // Freeze animation if paused

            if (currentStep >= steps) {
                clearInterval(timer);
                element.innerText = targetWord;
                resolve();
            } else {
                element.innerText = words[Math.floor(Math.random() * words.length)];
                currentStep++;
            }
        }, interval);
    });
}

// Global Keypress listener for Phase 4 Input
document.addEventListener('keydown', (e) => {
    if (!isAwaitingInput || isPaused) return;
    
    if (e.key === 'y' || e.key === 'Y') {
        userInputDisplay.innerText = 'y';
        isAwaitingInput = false;
        if(userDecisionFn) userDecisionFn('y');
    } else if (e.key === 'n' || e.key === 'N') {
        userInputDisplay.innerText = 'n';
        isAwaitingInput = false;
        if(userDecisionFn) userDecisionFn('n');
    }
});

// Await the user's decision
async function requestPrompt(promptStr) {
    promptArea.classList.remove('hidden');
    document.querySelector('.prompt-text').innerText = promptStr;
    userInputDisplay.innerText = '';
    
    outputArea.appendChild(promptArea);
    scrollToBottom();
    
    isAwaitingInput = true;
    
    return new Promise(resolve => {
        userDecisionFn = resolve;
    });
}

function createCherryBlossoms() {
    cherryBlossoms.innerHTML = '';
    for(let i = 0; i < 30; i++) {
        const petal = document.createElement('div');
        petal.className = 'petal';
        petal.style.left = Math.random() * 100 + 'vw';
        petal.style.animationDuration = Math.random() * 3 + 4 + 's';
        petal.style.animationDelay = Math.random() * 5 + 's';
        cherryBlossoms.appendChild(petal);
    }
}

// --- MAIN SEQUENCE ---
async function startNarrative() {
    await sleep(1000);
    
    // --- PHASE 1: Boot & Localization ---
    // Make this line 40% slower. Previous was 30. 40% slower visually is ~60-70ms. I'll use 70ms. 
    await typeText("L.O.G.O.S.: Logical (and) Ontological Generalisation Operating System", 70, "text-system");
    await sleep(500);
    
    // Hide Terminal / Isolated Text Overlay
    mainTerminal.style.opacity = '0';
    centeredTextOverlay.classList.remove('hidden');
    glitchTextMain.innerText = "Welcome to 'The Narrative'";
    
    await sleep(1000); 
    const bottomPrompt = document.getElementById('bottom-prompt-overlay');
    bottomPrompt.classList.remove('hidden');

    // Wait for ENTER while holding the Welcome screen
    await new Promise(resolve => {
        const handler = (e) => {
            if (e.key === 'Enter') {
                document.removeEventListener('keydown', handler);
                resolve();
            }
        };
        document.addEventListener('keydown', handler);
    });

    bottomPrompt.classList.add('hidden');
    centeredTextOverlay.classList.add('hidden');
    mainTerminal.style.opacity = '1';
    
    // Increased by ~20%
    await typeText("[STATUS]: Connection to thoughtscape Stable. Localizing Consciousness...", 50, "text-system");
    await sleep(1500);

    // --- PHASE 2: The Identification Glitch ---
    const idLine = await typeText("L.O.G.O.S.: Identification confirmed. Hello, ", 50);
    const glitchSpan = document.createElement('span');
    glitchSpan.className = 'text-warning text-glitch';
    idLine.appendChild(glitchSpan);
    
    await flashWords(glitchSpan, ["M[glitch]", "M!@#$", "ERROR", "Mx20%"], "M[glitch]", 1000);
    await sleep(1000);
    
    await typeText("L.O.G.O.S.: That is not the name that you know. Not the name that you go by.", 55);
    await sleep(1000);

    await typeText("L.O.G.O.S.: We can build you a name, a character.", 55);
    await sleep(1000);
    
    await typeText("Warning: High-intensity aesthetic detected. Switching to K-Drama Narrative Protocol.", 55, "text-warning");
    await sleep(1500);
    
    // Straight to Blackout
    blackoutOverlay.classList.remove('hidden');
    await sleep(800);
    
    centeredTextOverlay.classList.remove('hidden');
    glitchTextMain.innerHTML = "Truth is: He likes <span class='zoom-text'>YOU</span>.";
    await sleep(3500);
    
    centeredTextOverlay.classList.add('hidden');
    blackoutOverlay.classList.add('hidden');
    
    // --- PHASE 3: The System Crash ---
    createCherryBlossoms();
    cherryBlossoms.classList.remove('hidden');
    
    await typeText("L.O.G.O.S.: Current environment: Slow-motion cherry blossoms (Simulated).", 50, "text-system");
    await typeText("L.O.G.O.S.: Background music: 'Yes or No' by Groovy Room (Simulated).", 50, "text-system");
    
    // Now trigger music player appearance and audio
    const musicPlayer = document.getElementById('music-player');
    musicPlayer.classList.remove('hidden');
    bgMusic.volume = 0.4;
    bgMusic.play().catch(()=>{});

    await sleep(1000);
    
    await typeText("L.O.G.O.S.: He knows you like this music.", 75, "text-highlight");
    await sleep(1500);
    
    // Crash - disabled typing sound here to reduce noise overload
    for(let i=0; i<15; i++) {
        // use extremely fast delay, disable playSound 
        typeText("0x000F OVERFLOW EXCEPTION: MEMORY LEAK IN SECTOR 7G...", 5, "text-warning", false);
        await sleep(30);
    }
    currentBaseTitle = "Who is he?";
    cherryBlossoms.classList.add('hidden');
    
    await sleep(800);
    blackoutOverlay.classList.remove('hidden');
    await sleep(500);
    outputArea.innerHTML = ""; // Clear log
    blackoutOverlay.classList.add('hidden');
    
    await typeText("Who is he?", 120, "text-highlight"); // Slower
    await sleep(1000);
    
    const rootLine = await typeText("He is ", 75);
    const idGlitch = document.createElement('span');
    idGlitch.className = 'text-highlight text-glitch';
    rootLine.appendChild(idGlitch);
    
    await flashWords(idGlitch, ["Alden", "Raihan", "Headmaster"], "Kabir", 2500);
    
    await sleep(1000);
    const waitLine = await typeText("...someone who would", 75);
    for(let i=0; i<3; i++) {
        await sleep(1000);
        if(!isPaused) playKeySound();
        waitLine.innerHTML += ".";
        scrollToBottom();
    }
    await sleep(2500);
    
    // Recovery Phase snap
    outputArea.innerHTML = ""; 
    currentBaseTitle = "The Narrative";
    
    // --- PHASE 4: The Manifestation Ask ---
    await typeText("L.O.G.O.S.: Error 404: Character Stats not found for [M].", 50, "text-warning");
    await sleep(1000);
    
    await typeText("L.O.G.O.S.: He suggests a Physical Manifestation Event to resolve the error.", 55);
    await sleep(500);
    
    const explanationStr = "(This means I am asking you out on a date. Unfortunately I am apparently so bad at communication that I feel the need to make shit like this to ask people out. But hey, its all part of \"The Narrative\"). (Alden: Look at your browser tab)";
    const expLine = await typeText(explanationStr, 45, "text-system");
    expLine.innerHTML = "(This means I am asking you out on a date. Unfortunately I am apparently so bad at communication that I feel the need to make shit like this to ask people out. But hey, its all part of <span class='text-glitch text-highlight'>\"The Narrative\"</span>). (Alden: Look at your browser tab)";
    await sleep(1500);

    await typeText("Importing Physical Manifestation Event module...", 50, "text-system");
    
    loadingBarContainer.classList.remove('hidden');
    for(let i=0; i<=100; i+=5) {
        if(isPaused) { i -= 5; await sleep(100); continue; } // stick in place if paused
        loadingBar.style.width = i + "%";
        loadingText.innerText = i + "%";
        await sleep(80);
    }
    await sleep(500);
    loadingBarContainer.classList.add('hidden');
    
    await typeText("Goal: To manually converse your character into being. No code. Just coffee/drinks and D20s.", 60, "text-highlight");
    await sleep(1500);
    
    // --- BRANCHING LOGIC ---
    const decision = await requestPrompt("LOGOS: Requesting response on Physical Manifestation Event module (y/N): ");
    
    await sleep(500);
    promptArea.classList.add('hidden');
    
    if (decision === 'y') {
        const triggerLine = await typeText("Triggering Module: ", 50);
        const triggerGlitch = document.createElement('span');
        triggerLine.appendChild(triggerGlitch);
        await flashWords(triggerGlitch, ["Logistics Module", "!sys.halt", "ERR0R"], "Logistics Module", 1000);
        
        await typeText("Reality Anchored. Initializing direct communication line...", 60, "text-highlight");
        await sleep(1000);
        
        const phoneLine = document.createElement('h2');
        phoneLine.className = 'text-highlight text-glitch';
        phoneLine.style.textAlign = 'center';
        phoneLine.style.marginTop = '30px';
        phoneLine.innerText = "> CALL/TEXT TO START QUEST <"; 
        outputArea.appendChild(phoneLine);
        scrollToBottom();
        
    } else {
        await typeText("Loading Friends Module...", 50, "text-system");
        await sleep(1000);
        await typeText("L.O.G.O.S.: All chill. Consciousness remains localized. No need to worry.", 55);
        await sleep(1000);
        await typeText("Requesting response on DnD campaign enrollment instead...", 50, "text-system");
    }
}

// Initiate by click
document.addEventListener('click', () => {
    if(document.body.getAttribute('data-started') !== 'true') {
        document.body.setAttribute('data-started', 'true');
        outputArea.innerHTML = "";
        
        // Add explicit instructions text:
        const expLine = document.createElement('div');
        expLine.className = 'text-system';
        expLine.style.marginBottom = '20px';
        expLine.innerText = "> System explicit rule: Click the LOGOS core at any point to pause/resume the simulation.";
        outputArea.appendChild(expLine);

        startNarrative();
    }
}, { once: true });

// Start prompt
const initLine = document.createElement('div');
initLine.className = 'log-line text-system blink';
initLine.innerText = "Click anywhere inside the terminal to initialize L.O.G.O.S...";
outputArea.appendChild(initLine);
