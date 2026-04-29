const gameState = {
    petCount: 0,
    gameTime: 0,
    foxPosition: { x: 200, y: 200 },
    isFoxHidden: false,
    isSoundEnabled: false,
    lastMoveTime: 0,
    moveInterval: 1800, // Лиса двигается чаще
    gameArea: null,
    bushElements: [],
    gameTimer: null,
    isInitialized: false,
    foxMood: 'happy' // 'happy', 'excited', 'sleepy', 'playful'
};

// Получаем элементы DOM
const foxElement = document.getElementById('fox');
const foxSprite = document.getElementById('foxSprite');
const feedbackElement = document.getElementById('feedback');
const petCounterElement = document.getElementById('petCounter').querySelector('span');
const timerElement = document.getElementById('timer');
const restartButton = document.getElementById('restartBtn');
const petSound = document.getElementById('petSound');
const moveSound = document.getElementById('moveSound');
const gameArea = document.getElementById('gameArea');
const fallbackMessage = document.getElementById('fallbackMessage');
const hintText = document.querySelector('.hint');
const instructionText = document.querySelector('#instructionText');

// SVG элементы лисы
const foxFur = document.querySelector('.fox-fur');
const foxEyes = document.querySelectorAll('.fox-pupil');
const foxTail = document.querySelector('.fox-tail');
const foxBody = document.querySelector('.fox-body');

// Инициализация игры
function initGame() {
    console.log('Инициализация игры...');
    
    // Сброс состояния
    gameState.petCount = 0;
    gameState.gameTime = 0;
    gameState.isFoxHidden = false;
    gameState.lastMoveTime = Date.now();
    gameState.foxMood = 'happy';
    gameState.gameArea = gameArea;
    gameState.bushElements = document.querySelectorAll('.bush');
    gameState.isInitialized = true;
    
    // Сброс UI
    updateUI();
    updateFoxMood();
    
    // Очистка старого таймера
    if (gameState.gameTimer) {
        clearInterval(gameState.gameTimer);
    }
    
    // Старт таймера игры
    startGameTimer();
    
    // Начальная позиция лисы
    moveFoxToRandomPosition();
    
    // Настройка обработчиков событий
    setupEventListeners();
    
    // Начальная подсказка
    hintText.textContent = 'Кликай на лису! Она любит внимание.';
    instructionText.innerHTML = 'Подсказка: <strong>Кликай/Тапай на лису!</strong>';
    
    // Визуальное подтверждение загрузки
    foxElement.style.opacity = '1';
    foxElement.style.transform = 'scale(1)';
    
    // Запуск игрового цикла
    requestAnimationFrame(gameLoop);
    console.log('Игра инициализирована!');
}

// Настройка обработчиков событий
function setupEventListeners() {
    console.log('Настройка обработчиков событий...');
    
    // Удаляем старые обработчики
    foxElement.removeEventListener('click', handleFoxClick);
    foxElement.removeEventListener('touchstart', handleFoxTouch);
    restartButton.removeEventListener('click', initGame);
    
    // Обработчики для лисы
    foxElement.addEventListener('click', handleFoxClick);
    foxElement.addEventListener('touchstart', handleFoxTouch, { passive: true });
    
    // Добавляем эффект при наведении
    foxElement.addEventListener('mouseenter', () => {
        if (!gameState.isFoxHidden) {
            foxSprite.style.transform = 'scale(1.05)';
            foxTail.style.animationDuration = '1s'; // Хвост виляет быстрее
        }
    });
    
    foxElement.addEventListener('mouseleave', () => {
        foxSprite.style.transform = 'scale(1)';
        foxTail.style.animationDuration = '2s';
    });
    
    // Обработчики для кустов
    gameState.bushElements.forEach(bush => {
        bush.removeEventListener('click', handleBushClick);
        bush.removeEventListener('touchstart', handleBushTouch);
        bush.addEventListener('click', handleBushClick);
        bush.addEventListener('touchstart', handleBushTouch, { passive: true });
    });
    
    // Кнопка перезапуска
    restartButton.addEventListener('click', initGame);
    
    // Включение звука при первом взаимодействии
    document.addEventListener('click', enableSound, { once: true });
    document.addEventListener('touchstart', enableSound, { once: true });
    
    console.log('Обработчики событий настроены');
}

// Обработка клика по лисе
function handleFoxClick(event) {
    event.preventDefault();
    event.stopPropagation();
    petFox();
}

// Обработка касания лисы
function handleFoxTouch(event) {
    event.preventDefault();
    event.stopPropagation();
    petFox();
}

// Основная функция "погладить лису"
function petFox() {
    if (gameState.isFoxHidden) return;
    
    console.log('Лиса поглажена!');
    
    // Анимация реакции
    foxSprite.style.animation = 'petReaction 0.6s ease';
    
    // Меняем настроение лисы
    if (gameState.petCount < 5) {
        gameState.foxMood = 'happy';
    } else if (gameState.petCount < 15) {
        gameState.foxMood = 'excited';
    } else {
        gameState.foxMood = 'playful';
    }
    updateFoxMood();
    
    // Случайная эмоция
    const emoji = getRandomEmoji();
    feedbackElement.textContent = emoji;
    feedbackElement.style.animation = 'heartPop 1s ease forwards';
    
    // Звук
    if (gameState.isSoundEnabled) {
        petSound.currentTime = 0;
        petSound.play().catch(e => console.log('Звук не воспроизведён:', e));
    }
    
    // Увеличиваем счетчик
    gameState.petCount++;
    updateUI();
    
    // Обновляем подсказку
    if (gameState.petCount === 1) {
        hintText.textContent = 'Отлично! Продолжай гладить!';
    } else if (gameState.petCount === 5) {
        hintText.textContent = 'Лиса рада тебе! 🦊';
    }
    
    // Через 0.6 секунды двигаем лису
    setTimeout(() => {
        foxSprite.style.animation = '';
        feedbackElement.style.animation = '';
        
        // 25% шанс, что лиса спрячется (после 3 поглаживаний)
        if (Math.random() < 0.25 && gameState.petCount > 3) {
            hideFox();
        } else {
            moveFoxToRandomPosition();
        }
    }, 600);
}

// Обновление настроения лисы
function updateFoxMood() {
    const foxSvg = document.querySelector('.fox-body');
    
    switch(gameState.foxMood) {
        case 'happy':
            foxTail.style.animationDuration = '1.5s';
            foxEyes.forEach(eye => {
                eye.style.animation = 'blink 3s infinite';
            });
            break;
        case 'excited':
            foxTail.style.animationDuration = '0.8s';
            foxSprite.style.animationDuration = '2s';
            break;
        case 'playful':
            foxTail.style.animationDuration = '0.6s';
            foxSprite.style.animation = 'idleFloat 2s ease-in-out infinite';
            break;
        case 'sleepy':
            foxTail.style.animation = 'none';
            foxSprite.style.animation = 'none';
            break;
    }
}

// Поиск лисы в кустах
function handleBushClick(event) {
    event.preventDefault();
    event.stopPropagation();
    searchFox(event.target);
}

function handleBushTouch(event) {
    event.preventDefault();
    event.stopPropagation();
    searchFox(event.target);
}

function searchFox(bushElement) {
    if (!gameState.isFoxHidden) return;
    
    console.log('Поиск лисы в кустах...');
    
    const bushRect = bushElement.getBoundingClientRect();
    const bushCenterX = bushRect.left + bushRect.width / 2;
    const bushCenterY = bushRect.top + bushRect.height / 2;
    
    const foxRect = foxElement.getBoundingClientRect();
    const foxCenterX = foxRect.left + foxRect.width / 2;
    const foxCenterY = foxRect.top + foxRect.height / 2;
    
    const distance = Math.sqrt(
        Math.pow(bushCenterX - foxCenterX, 2) + Math.pow(bushCenterY - foxCenterY, 2)
    );
    
    if (distance < 150) {
        console.log('Лиса найдена!');
        foxFound();
        feedbackElement.textContent = '🎯';
        feedbackElement.style.animation = 'heartPop 1s ease forwards';
        hintText.textContent = 'Ура! Ты нашёл лису! Продолжай гладить!';
    } else {
        console.log('Лиса не здесь...');
        feedbackElement.textContent = '🌿';
        feedbackElement.style.animation = 'heartPop 0.5s ease forwards';
        hintText.textContent = 'Не здесь... Ищи дальше!';
        
        setTimeout(() => {
            if (gameState.isFoxHidden) {
                hintText.textContent = 'Лиса спряталась за одним из кустов!';
            }
        }, 1000);
    }
}

// Лиса найдена
function foxFound() {
    gameState.isFoxHidden = false;
    gameState.foxMood = 'excited';
    updateFoxMood();
    
    foxElement.style.opacity = '1';
    foxElement.style.transform = 'scale(1)';
    
    // Дополнительные очки за находку
    gameState.petCount += 2;
    updateUI();
    
    setTimeout(() => {
        feedbackElement.style.animation = '';
        moveFoxToRandomPosition();
    }, 1000);
}

// Перемещение лисы в случайную позицию
function moveFoxToRandomPosition() {
    if (!gameArea || !foxElement) return;
    
    const gameAreaRect = gameArea.getBoundingClientRect();
    const foxWidth = foxElement.offsetWidth;
    const foxHeight = foxElement.offsetHeight;
    
    const maxX = gameAreaRect.width - foxWidth;
    const maxY = gameAreaRect.height - foxHeight;
    
    gameState.foxPosition = {
        x: Math.random() * maxX,
        y: Math.random() * maxY
    };
    
    // Плавное перемещение
    foxElement.style.transition = 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
    foxElement.style.left = `${gameState.foxPosition.x}px`;
    foxElement.style.top = `${gameState.foxPosition.y}px`;
    
    // Иногда поворачиваем лису
    if (Math.random() > 0.5) {
        foxSprite.style.transform = `scaleX(${Math.random() > 0.5 ? 1 : -1})`;
    }
    
    gameState.lastMoveTime = Date.now();
    
    if (Math.random() < 0.4 && gameState.isSoundEnabled) {
        moveSound.currentTime = 0;
        moveSound.play().catch(e => console.log('Звук движения не воспроизведён:', e));
    }
    
    console.log('Лиса перемещена на:', gameState.foxPosition);
}

// Скрыть лису
function hideFox() {
    if (gameState.isFoxHidden) return;
    
    console.log('Лиса прячется...');
    gameState.isFoxHidden = true;
    gameState.foxMood = 'playful';
    updateFoxMood();
    
    foxElement.style.opacity = '0.3';
    foxElement.style.transform = 'scale(0.8)';
    hintText.textContent = 'Лиса спряталась за кустом! Попробуй найти её!';
    
    // Автоматически показываем лису через 7 секунд
    setTimeout(() => {
        if (gameState.isFoxHidden) {
            console.log('Лиса выходит из укрытия...');
            gameState.isFoxHidden = false;
            gameState.foxMood = 'happy';
            updateFoxMood();
            
            foxElement.style.opacity = '1';
            foxElement.style.transform = 'scale(1)';
            hintText.textContent = 'Лиса снова на виду! Продолжай гладить!';
        }
    }, 7000);
}

// Игровой цикл
function gameLoop() {
    if (!gameState.isInitialized) {
        requestAnimationFrame(gameLoop);
        return;
    }
    
    const currentTime = Date.now();
    
    // Двигаем лису каждые 1.8 секунды
    if (currentTime - gameState.lastMoveTime > gameState.moveInterval && !gameState.isFoxHidden) {
        if (Math.random() < 0.85) {
            moveFoxToRandomPosition();
        }
        gameState.lastMoveTime = currentTime;
    }
    
    requestAnimationFrame(gameLoop);
}

// Включение звука
function enableSound() {
    gameState.isSoundEnabled = true;
    console.log('Звук включен');
    
    petSound.volume = 0.1;
    moveSound.volume = 0.1;
    
    petSound.play().then(() => {
        petSound.pause();
        petSound.currentTime = 0;
    }).catch(e => console.log('Аудио не может быть воспроизведено:', e));
}

// Запуск таймера игры
function startGameTimer() {
    gameState.gameTimer = setInterval(() => {
        gameState.gameTime++;
        timerElement.textContent = gameState.gameTime;
        
        // Каждые 30 секунд меняем подсказку
        if (gameState.gameTime % 30 === 0 && gameState.gameTime > 0) {
            const hints = [
                'Попробуй кликнуть на разные части лисы!',
                'Лиса любит, когда её гладят по спинке!',
                'Не забывай искать лису, если она спряталась!'
            ];
            hintText.textContent = hints[Math.floor(Math.random() * hints.length)];
        }
    }, 1000);
}

// Обновление интерфейса
function updateUI() {
    petCounterElement.textContent = gameState.petCount;
    
    if (gameState.petCount === 3) {
        instructionText.innerHTML = 'Отлично! <strong>Лиса счастлива!</strong> Продолжай!';
    } else if (gameState.petCount === 10) {
        instructionText.innerHTML = 'Супер! <strong>Ты настоящий друг лис!</strong> 🦊✨';
        gameState.foxMood = 'excited';
        updateFoxMood();
    } else if (gameState.petCount === 20) {
        instructionText.innerHTML = 'Невероятно! <strong>Лиса обожает тебя!</strong> 💖🦊';
        gameState.foxMood = 'playful';
        updateFoxMood();
    } else if (gameState.petCount === 30) {
        instructionText.innerHTML = 'Ты <strong>мастер по лисам!</strong> 👑🦊';
    }
}

// Получение случайной эмоции
function getRandomEmoji() {
    const emojis = ['❤️', '😊', '🌟', '🦊', '✨', '🥰', '😍', '👍', '😘', '🤗', '😄', '🥳'];
    return emojis[Math.floor(Math.random() * emojis.length)];
}

// Проверка загрузки страницы
window.addEventListener('load', () => {
    console.log('Страница загружена');
    
    if (!foxElement || !foxSprite || !gameArea) {
        console.error('Не все элементы загрузились');
        if (fallbackMessage) {
            fallbackMessage.style.display = 'flex';
        }
        return;
    }
    
    // Инициализируем игру
    initGame();
    
    setTimeout(() => {
        document.querySelector('.instructions').style.opacity = '1';
        console.log('Игра готова к использованию!');
    }, 1000);
});

// Обработка ошибок
window.addEventListener('error', (event) => {
    console.error('Ошибка в игре:', event.error);
});

// Экспортируем gameState для отладки
window.gameState = gameState;
console.log('Скрипт игры загружен');