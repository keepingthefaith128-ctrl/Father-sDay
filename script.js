(function() {
  // ----- Father's Day Levels (5 levels) - All about PAPA -----
  const LEVELS = [
    { plain: "WORLDS BEST PAPA", hint: "you're number one" },
    { plain: "I LOVE YOU PAPA", hint: "three special words" },
    { plain: "SUPER PAPA", hint: "you're my hero" },
    { plain: "PAPA YOU ARE MY ROCK", hint: "steady and strong" },
    { plain: "HAPPY FATHERS DAY PAPA", hint: "celebrate today" }
  ];

  // ----- state -----
  let currentLevel = 0;
  let currentPlain = '';
  let currentCipher = [];
  let cipherToPlainMap = {};
  let userMapping = {};
  let usedPlaintextLetters = new Set();
  let gameSolved = false;
  let cipherFrequency = {};
  let isCelebrating = false;
  let selectedCipher = null;

  // ----- Undo/Redo History -----
  let history = [];
  let historyIndex = -1;
  const MAX_HISTORY = 50;

  // DOM refs
  const cipherDisplay = document.getElementById('cipherDisplay');
  const letterHints = document.getElementById('letterHints');
  const progressCount = document.getElementById('progressCount');
  const totalCount = document.getElementById('totalCount');
  const levelDisplay = document.getElementById('levelDisplay');
  const totalLevels = document.getElementById('totalLevels');
  const keyboardContainer = document.getElementById('keyboardContainer');
  const messageBox = document.getElementById('messageBox');
  const selectedLetterDisplay = document.getElementById('selectedLetter');
  const selectedHint = document.getElementById('selectedHint');
  const resetBtn = document.getElementById('resetGameBtn');
  const undoBtn = document.getElementById('undoBtn');
  const redoBtn = document.getElementById('redoBtn');
  const clearBtn = document.getElementById('clearBtn');
  const giveHintBtn = document.getElementById('giveHintBtn');
  const celebrationOverlay = document.getElementById('celebrationOverlay');
  const closeCelebration = document.getElementById('closeCelebration');
  const balloonContainer = document.getElementById('balloonContainer');
  const confettiContainer = document.getElementById('confettiContainer');

  totalLevels.textContent = LEVELS.length;

  // ----- Save state for undo/redo -----
  function saveState() {
    const state = {
      userMapping: { ...userMapping },
      usedPlaintextLetters: new Set(usedPlaintextLetters),
      gameSolved: gameSolved,
      selectedCipher: selectedCipher
    };
    
    history = history.slice(0, historyIndex + 1);
    history.push(state);
    historyIndex = history.length - 1;
    
    if (history.length > MAX_HISTORY) {
      history.shift();
      historyIndex--;
    }
    updateUndoRedoButtons();
  }

  function restoreState(state) {
    userMapping = { ...state.userMapping };
    usedPlaintextLetters = new Set(state.usedPlaintextLetters);
    gameSolved = state.gameSolved;
    selectedCipher = state.selectedCipher;
    renderAll();
    updateSelectedDisplay();
    updateUndoRedoButtons();
  }

  function undo() {
    if (historyIndex > 0 && !isCelebrating && !gameSolved) {
      historyIndex--;
      restoreState(history[historyIndex]);
      updateMessage('↩️ Undo', '');
    }
  }

  function redo() {
    if (historyIndex < history.length - 1 && !isCelebrating && !gameSolved) {
      historyIndex++;
      restoreState(history[historyIndex]);
      updateMessage('↪️ Redo', '');
    }
  }

  function updateUndoRedoButtons() {
    undoBtn.disabled = historyIndex <= 0 || isCelebrating || gameSolved;
    redoBtn.disabled = historyIndex >= history.length - 1 || isCelebrating || gameSolved;
  }

  // ----- helpers -----
  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function generateSubstitution() {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const shuffled = shuffleArray([...letters]);
    const map = {};
    for (let i = 0; i < letters.length; i++) {
      map[letters[i]] = shuffled[i];
    }
    return map;
  }

  function calculateFrequency() {
    const freq = {};
    for (let item of currentCipher) {
      if (!item.isSpace) {
        const char = item.cipherChar;
        freq[char] = (freq[char] || 0) + 1;
      }
    }
    return freq;
  }

  function loadLevel(levelIndex) {
    if (levelIndex >= LEVELS.length) {
      showCelebration();
      return;
    }
    currentLevel = levelIndex;
    levelDisplay.textContent = currentLevel + 1;
    
    const phraseObj = LEVELS[levelIndex];
    currentPlain = phraseObj.plain.toUpperCase();
    const plainToCipher = generateSubstitution();
    
    // Build cipher to plain map
    cipherToPlainMap = {};
    for (let plain in plainToCipher) {
      const cipher = plainToCipher[plain];
      cipherToPlainMap[cipher] = plain;
    }
    
    const plainChars = currentPlain.split('');
    currentCipher = plainChars.map((ch, idx) => {
      if (ch === ' ') {
        return { char: ' ', isSpace: true, index: idx };
      } else {
        const cipherChar = plainToCipher[ch];
        return { 
          char: ch, 
          isSpace: false, 
          index: idx, 
          cipherChar: cipherChar, 
          plainChar: ch 
        };
      }
    });

    userMapping = {};
    usedPlaintextLetters = new Set();
    gameSolved = false;
    selectedCipher = null;
    cipherFrequency = calculateFrequency();

    history = [];
    historyIndex = -1;
    saveState();

    renderAll();
    updateSelectedDisplay();
    updateMessage(`❤️ Level ${currentLevel+1}: ${phraseObj.hint}`, '');
    updateUndoRedoButtons();
  }

  // ----- Celebration -----
  function showCelebration() {
    isCelebrating = true;
    celebrationOverlay.classList.add('active');
    createBalloons();
    createConfetti();
    updateUndoRedoButtons();
  }

  function createBalloons() {
    balloonContainer.innerHTML = '';
    const emojis = ['🎈', '🎈', '🎈', '🎈', '🎈', '🎈', '🎈', '🎈', '🎈', '🎈', 
                    '🎈', '🎈', '🎈', '🎈', '🎈', '🎈', '🎈', '🎈', '🎈', '🎈'];
    
    for (let i = 0; i < 25; i++) {
      const balloon = document.createElement('div');
      balloon.className = 'balloon';
      balloon.textContent = emojis[i % emojis.length];
      balloon.style.left = Math.random() * 100 + '%';
      balloon.style.fontSize = (2 + Math.random() * 3) + 'rem';
      balloon.style.animationDuration = (4 + Math.random() * 4) + 's';
      balloon.style.animationDelay = Math.random() * 3 + 's';
      balloonContainer.appendChild(balloon);
    }
  }

  function createConfetti() {
    confettiContainer.innerHTML = '';
    const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff6bb5', '#ffd700', '#ff8a5c', '#a66bff'];
    
    for (let i = 0; i < 120; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.width = (5 + Math.random() * 10) + 'px';
      piece.style.height = (5 + Math.random() * 10) + 'px';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      piece.style.animationDuration = (3 + Math.random() * 4) + 's';
      piece.style.animationDelay = Math.random() * 5 + 's';
      piece.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      confettiContainer.appendChild(piece);
    }
  }

  function hideCelebration() {
    celebrationOverlay.classList.remove('active');
    balloonContainer.innerHTML = '';
    confettiContainer.innerHTML = '';
    isCelebrating = false;
    loadLevel(0);
  }

  // ----- Render functions -----
  function renderCipher() {
    let html = '';
    let hintHtml = '';
    
    for (let i = 0; i < currentCipher.length; i++) {
      const item = currentCipher[i];
      if (item.isSpace) {
        html += `<span class="space-marker"> </span>`;
        hintHtml += `<span class="hint-space"> </span>`;
      } else {
        const cipherChar = item.cipherChar;
        const mappedPlain = userMapping[cipherChar] || null;
        const isSolved = mappedPlain !== null;
        const displayChar = isSolved ? mappedPlain : cipherChar;
        
        let cls = 'char-slot';
        let statusClass = '';
        if (isSolved) {
          const isCorrect = mappedPlain === item.plainChar;
          statusClass = isCorrect ? 'solved-correct' : 'solved-wrong';
          cls += ' ' + statusClass;
        }
        
        html += `<span class="${cls}" data-index="${i}" data-cipher="${cipherChar}" data-plain="${item.plainChar}">${displayChar}</span>`;
        
        const freq = cipherFrequency[cipherChar] || 0;
        hintHtml += `<span class="hint-slot">${freq > 0 ? freq : ''}</span>`;
      }
    }
    cipherDisplay.innerHTML = html;
    letterHints.innerHTML = hintHtml;
  }

  function renderKeyboard() {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    let html = '<div class="key-row cipher-row">';
    
    // Show cipher letters as keys
    for (let i = 0; i < alphabet.length; i++) {
      const cipherLetter = alphabet[i];
      const isMapped = userMapping[cipherLetter] !== undefined;
      const mappedPlain = userMapping[cipherLetter] || '';
      
      // Check if this cipher letter appears in the puzzle
      let appears = false;
      for (let item of currentCipher) {
        if (!item.isSpace && item.cipherChar === cipherLetter) {
          appears = true;
          break;
        }
      }
      
      if (!appears) {
        html += `<button class="key-btn hidden" style="opacity:0.2;pointer-events:none;">${cipherLetter}</button>`;
        continue;
      }
      
      const selectedClass = (selectedCipher === cipherLetter) ? 'selected' : '';
      const isCorrect = isMapped && cipherToPlainMap[cipherLetter] === mappedPlain;
      const correctClass = isCorrect ? 'correct' : '';
      const wrongClass = isMapped && !isCorrect ? 'wrong' : '';
      
      const label = isMapped ? `${cipherLetter}→${mappedPlain}` : cipherLetter;
      
      html += `<button class="key-btn cipher-btn ${selectedClass} ${correctClass} ${wrongClass}" data-cipher="${cipherLetter}" data-mapped="${isMapped}">
        ${label}
      </button>`;
    }
    html += '</div>';
    
    // Add plaintext selection row
    html += '<div class="key-row plaintext-row" style="margin-top:0.4rem;border-top:2px dashed #b8cfe0;padding-top:0.6rem;">';
    const plaintextAlphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    for (let i = 0; i < plaintextAlphabet.length; i++) {
      const letter = plaintextAlphabet[i];
      const isUsed = usedPlaintextLetters.has(letter);
      const usedClass = isUsed ? 'used' : '';
      
      html += `<button class="key-btn plaintext-btn ${usedClass}" data-letter="${letter}" data-used="${isUsed}">
        ${letter}
      </button>`;
    }
    html += '</div>';
    
    keyboardContainer.innerHTML = html;

    // Cipher buttons
    document.querySelectorAll('.cipher-btn').forEach(btn => {
      btn.addEventListener('click', onCipherClick);
    });
    
    // Plaintext buttons
    document.querySelectorAll('.plaintext-btn:not(.used)').forEach(btn => {
      btn.addEventListener('click', onPlaintextClick);
    });
  }

  function onCipherClick(e) {
    if (isCelebrating || gameSolved) return;
    const btn = e.currentTarget;
    const cipherChar = btn.dataset.cipher;
    
    if (selectedCipher === cipherChar) {
      // Deselect
      selectedCipher = null;
    } else {
      selectedCipher = cipherChar;
    }
    updateSelectedDisplay();
    renderKeyboard();
    if (selectedCipher) {
      updateMessage(`Selected cipher: ${selectedCipher} → ${userMapping[selectedCipher] || '?'}`, '');
    } else {
      updateMessage('Select a cipher letter', '');
    }
  }

  function onPlaintextClick(e) {
    if (isCelebrating || gameSolved) return;
    if (!selectedCipher) {
      updateMessage('⚠️ First click a cipher letter above!', '');
      return;
    }
    
    const btn = e.currentTarget;
    const plaintextLetter = btn.dataset.letter;
    const isUsed = btn.dataset.used === 'true';
    
    if (isUsed) {
      let usedBy = null;
      for (let c in userMapping) {
        if (userMapping[c] === plaintextLetter) {
          usedBy = c;
          break;
        }
      }
      if (usedBy && usedBy !== selectedCipher) {
        updateMessage(`"${plaintextLetter}" is already mapped to "${usedBy}". Remove it first.`, '');
        return;
      }
    }
    
    saveState();
    
    // If this plaintext letter was used by another cipher, remove that mapping
    for (let c in userMapping) {
      if (userMapping[c] === plaintextLetter && c !== selectedCipher) {
        delete userMapping[c];
        usedPlaintextLetters.delete(plaintextLetter);
        break;
      }
    }
    
    // If this cipher was already mapped, remove the old mapping
    if (userMapping[selectedCipher] !== undefined) {
      const oldPlain = userMapping[selectedCipher];
      usedPlaintextLetters.delete(oldPlain);
    }
    
    // Set new mapping
    userMapping[selectedCipher] = plaintextLetter;
    usedPlaintextLetters.add(plaintextLetter);
    
    // Check if correct
    const isCorrect = cipherToPlainMap[selectedCipher] === plaintextLetter;
    
    if (isCorrect) {
      updateMessage(`✅ Correct! ${selectedCipher} → ${plaintextLetter} 🟢`, '');
    } else {
      updateMessage(`❌ Wrong! ${selectedCipher} → ${plaintextLetter} is incorrect. Try again! 🔴`, '');
      setTimeout(() => {
        if (!gameSolved && userMapping[selectedCipher] === plaintextLetter) {
          saveState();
          usedPlaintextLetters.delete(plaintextLetter);
          delete userMapping[selectedCipher];
          renderAll();
          updateMessage(`🔴 Removed wrong mapping ${selectedCipher} → ${plaintextLetter}`, '');
        }
      }, 1500);
    }
    
    renderAll();
    updateSelectedDisplay();
  }

  function renderProgress() {
    let solvedCount = 0;
    let correctCount = 0;
    const total = currentCipher.filter(item => !item.isSpace).length;
    const uniqueCiphers = new Set();
    
    for (let item of currentCipher) {
      if (!item.isSpace) {
        uniqueCiphers.add(item.cipherChar);
        if (userMapping[item.cipherChar] !== undefined) {
          solvedCount++;
          if (userMapping[item.cipherChar] === item.plainChar) {
            correctCount++;
          }
        }
      }
    }
    
    let uniqueCorrect = 0;
    for (let cipher of uniqueCiphers) {
      if (userMapping[cipher] === cipherToPlainMap[cipher]) {
        uniqueCorrect++;
      }
    }
    
    progressCount.textContent = uniqueCorrect;
    totalCount.textContent = uniqueCiphers.size;
    
    if (uniqueCorrect === uniqueCiphers.size && uniqueCiphers.size > 0 && !gameSolved) {
      gameSolved = true;
      updateMessage('🎉 Level complete! Moving to next...', 'success');
      updateUndoRedoButtons();
      setTimeout(() => {
        loadLevel(currentLevel + 1);
      }, 1500);
    }
  }

  function renderAll() {
    renderCipher();
    renderKeyboard();
    renderProgress();
    updateUndoRedoButtons();
  }

  function updateSelectedDisplay() {
    if (selectedCipher) {
      const mapped = userMapping[selectedCipher] || '?';
      selectedLetterDisplay.textContent = `${selectedCipher} → ${mapped}`;
      selectedHint.textContent = `Click a letter below to map it, or click again to clear`;
      selectedLetterDisplay.style.color = '#1a3a5c';
    } else {
      selectedLetterDisplay.textContent = '—';
      selectedHint.textContent = 'Click a cipher letter to map it';
      selectedLetterDisplay.style.color = '#8aacc8';
    }
  }

  function updateMessage(msg, type = '') {
    messageBox.textContent = msg;
    messageBox.className = 'message-box';
    if (type === 'success') messageBox.classList.add('success');
  }

  function clearAll() {
    if (isCelebrating || gameSolved) return;
    if (Object.keys(userMapping).length === 0) {
      updateMessage('Nothing to clear!', '');
      return;
    }
    saveState();
    userMapping = {};
    usedPlaintextLetters = new Set();
    selectedCipher = null;
    updateSelectedDisplay();
    renderAll();
    updateMessage('🗑️ Cleared all mappings', '');
  }

  function giveHint() {
    if (isCelebrating || gameSolved) return;
    
    let unmapped = [];
    for (let item of currentCipher) {
      if (!item.isSpace && userMapping[item.cipherChar] === undefined) {
        unmapped.push(item.cipherChar);
      }
    }
    
    if (unmapped.length === 0) {
      updateMessage('All ciphers are mapped!', 'success');
      return;
    }
    
    const cipherChar = unmapped[Math.floor(Math.random() * unmapped.length)];
    const correctPlain = cipherToPlainMap[cipherChar];
    
    if (usedPlaintextLetters.has(correctPlain)) {
      for (let c of unmapped) {
        if (!usedPlaintextLetters.has(cipherToPlainMap[c])) {
          placeHint(c, cipherToPlainMap[c]);
          return;
        }
      }
      updateMessage('No available hints (all correct letters are used elsewhere)', '');
      return;
    }
    
    placeHint(cipherChar, correctPlain);
  }

  function placeHint(cipherChar, plaintextChar) {
    saveState();
    if (userMapping[cipherChar] !== undefined) {
      usedPlaintextLetters.delete(userMapping[cipherChar]);
    }
    for (let c in userMapping) {
      if (userMapping[c] === plaintextChar) {
        delete userMapping[c];
        break;
      }
    }
    userMapping[cipherChar] = plaintextChar;
    usedPlaintextLetters.add(plaintextChar);
    selectedCipher = null;
    updateSelectedDisplay();
    renderAll();
    updateMessage(`💡 Hint: ${cipherChar} → ${plaintextChar} 🟢`, '');
  }

  function resetGame() {
    if (isCelebrating) {
      hideCelebration();
      return;
    }
    loadLevel(0);
  }

  // ----- Keyboard shortcuts -----
  function handleKeyboardShortcuts(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        redo();
      } else {
        undo();
      }
    }
  }

  // ----- init -----
  function init() {
    loadLevel(0);
    resetBtn.addEventListener('click', resetGame);
    undoBtn.addEventListener('click', undo);
    redoBtn.addEventListener('click', redo);
    clearBtn.addEventListener('click', clearAll);
    giveHintBtn.addEventListener('click', giveHint);
    closeCelebration.addEventListener('click', hideCelebration);
    document.addEventListener('keydown', handleKeyboardShortcuts);
  }

  init();
})();