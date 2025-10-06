// script.js - Navalhanma
class NavalhanmaGame {
    constructor() {
        this.gridSize = 10;
        this.ships = [
            { name: "Porta-aviões", size: 5, count: 1 },
            { name: "Couraçado", size: 4, count: 1 },
            { name: "Cruzador", size: 3, count: 1 },
            { name: "Submarino", size: 3, count: 1 },
            { name: "Destroyer", size: 2, count: 1 }
        ];
        
        this.gameState = {
            playerShips: [],
            computerShips: [],
            playerHits: [],
            playerMisses: [],
            computerHits: [],
            computerMisses: [],
            gameStarted: false,
            playerTurn: true,
            gameOver: false,
            placingShips: false
        };
        
        this.init();
    }
    
    init() {
        this.cacheDOM();
        this.bindEvents();
        this.createGrids();
        this.updateShipsInfo();
        this.updateGameStatus("Clique em 'Iniciar Jogo' para começar");
    }
    
    cacheDOM() {
        this.playerGrid = document.getElementById('player-grid');
        this.computerGrid = document.getElementById('computer-grid');
        this.startBtn = document.getElementById('start-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.autoPlaceBtn = document.getElementById('auto-place-btn');
        this.gameStatus = document.getElementById('game-status');
        this.shipsInfo = document.getElementById('ships-info');
        this.gameOverModal = document.getElementById('game-over-modal');
        this.modalTitle = document.getElementById('modal-title');
        this.modalMessage = document.getElementById('modal-message');
        this.playAgainBtn = document.getElementById('play-again-btn');
    }
    
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.playAgainBtn.addEventListener('click', () => this.resetGame());
        this.autoPlaceBtn.addEventListener('click', () => this.autoPlacePlayerShips());
        
        // Event delegation para o grid do computador
        this.computerGrid.addEventListener('click', (e) => {
            if (e.target.classList.contains('cell')) {
                this.handlePlayerAttack(e.target);
            }
        });
    }
    
    createGrids() {
        this.createGrid(this.playerGrid);
        this.createGrid(this.computerGrid);
    }
    
    createGrid(gridElement) {
        gridElement.innerHTML = '';
        
        for (let i = 0; i < this.gridSize * this.gridSize; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = i;
            cell.dataset.row = Math.floor(i / this.gridSize);
            cell.dataset.col = i % this.gridSize;
            gridElement.appendChild(cell);
        }
    }
    
    updateShipsInfo() {
        this.shipsInfo.innerHTML = '';
        
        this.ships.forEach(ship => {
            const shipElement = document.createElement('div');
            shipElement.className = 'ship-type';
            shipElement.dataset.shipName = ship.name;
            
            for (let i = 0; i < ship.size; i++) {
                const shipCell = document.createElement('div');
                shipCell.className = 'ship-cell';
                shipElement.appendChild(shipCell);
            }
            
            const shipName = document.createElement('span');
            shipName.textContent = ship.name;
            shipElement.appendChild(shipName);
            
            this.shipsInfo.appendChild(shipElement);
        });
    }
    
    autoPlacePlayerShips() {
        if (this.gameState.gameStarted) return;
        
        // Limpar navios existentes
        this.clearPlayerShips();
        
        // Posicionar navios automaticamente
        this.gameState.playerShips = this.placeShipsAutomatically(this.playerGrid, true);
        this.updateGameStatus("Navios posicionados! Clique em 'Iniciar Jogo'");
    }
    
    clearPlayerShips() {
        const playerShipCells = this.playerGrid.querySelectorAll('.cell.ship');
        playerShipCells.forEach(cell => {
            cell.classList.remove('ship');
            delete cell.dataset.ship;
        });
        this.gameState.playerShips = [];
    }
    
    placeShipsAutomatically(gridElement, isPlayer = false) {
        const shipsToPlace = [...this.ships];
        const placedShips = [];
        
        shipsToPlace.forEach(ship => {
            for (let i = 0; i < ship.count; i++) {
                let placed = false;
                let attempts = 0;
                
                while (!placed && attempts < 100) {
                    const horizontal = Math.random() < 0.5;
                    const row = Math.floor(Math.random() * this.gridSize);
                    const col = Math.floor(Math.random() * this.gridSize);
                    
                    if (this.canPlaceShip(gridElement, row, col, ship.size, horizontal)) {
                        const shipPositions = this.placeShip(
                            gridElement, 
                            row, 
                            col, 
                            ship.size, 
                            horizontal, 
                            ship.name, 
                            isPlayer
                        );
                        
                        placedShips.push({
                            name: ship.name,
                            size: ship.size,
                            positions: shipPositions,
                            hits: []
                        });
                        
                        placed = true;
                    }
                    attempts++;
                }
            }
        });
        
        return placedShips;
    }
    
    canPlaceShip(gridElement, row, col, size, horizontal) {
        if (horizontal) {
            if (col + size > this.gridSize) return false;
            for (let i = 0; i < size; i++) {
                if (this.isShipAt(gridElement, row, col + i)) return false;
            }
        } else {
            if (row + size > this.gridSize) return false;
            for (let i = 0; i < size; i++) {
                if (this.isShipAt(gridElement, row + i, col)) return false;
            }
        }
        return true;
    }
    
    isShipAt(gridElement, row, col) {
        const index = row * this.gridSize + col;
        const cell = gridElement.children[index];
        return cell.classList.contains('ship');
    }
    
    placeShip(gridElement, row, col, size, horizontal, shipName, isPlayer) {
        const positions = [];
        
        for (let i = 0; i < size; i++) {
            let index;
            if (horizontal) {
                index = row * this.gridSize + (col + i);
            } else {
                index = (row + i) * this.gridSize + col;
            }
            
            const cell = gridElement.children[index];
            cell.classList.add('ship');
            if (isPlayer) {
                cell.dataset.ship = shipName;
            }
            positions.push(index);
        }
        
        return positions;
    }
    
    startGame() {
        if (this.gameState.gameStarted) return;
        
        // Verificar se o jogador posicionou todos os navios
        const playerShipCells = this.playerGrid.querySelectorAll('.cell.ship').length;
        const requiredShips = this.ships.reduce((total, ship) => total + (ship.size * ship.count), 0);
        
        if (playerShipCells < requiredShips) {
            this.updateGameStatus("Posicione todos os seus navios antes de iniciar!");
            return;
        }
        
        this.gameState.gameStarted = true;
        this.gameState.playerTurn = true;
        
        // Posicionar navios do computador
        this.gameState.computerShips = this.placeShipsAutomatically(this.computerGrid);
        
        this.startBtn.disabled = true;
        this.resetBtn.disabled = false;
        this.autoPlaceBtn.disabled = true;
        
        this.updateGameStatus("Sua vez! Ataque o campo inimigo!");
    }
    
    handlePlayerAttack(cell) {
        if (!this.gameState.playerTurn || this.gameState.gameOver || !this.gameState.gameStarted) {
            return;
        }
        
        const index = parseInt(cell.dataset.index);
        
        if (this.gameState.playerHits.includes(index) || this.gameState.playerMisses.includes(index)) {
            return; // Já atacou esta célula
        }
        
        this.attackCell(index, 'player', cell);
    }
    
    attackCell(index, attacker, cellElement = null) {
        const isPlayerAttack = attacker === 'player';
        const gridElement = isPlayerAttack ? this.computerGrid : this.playerGrid;
        const cell = cellElement || gridElement.children[index];
        
        // Verificar se acertou um navio
        if (cell.classList.contains('ship')) {
            this.createExplosionEffect(cell);
            cell.classList.add('hit');
            
            if (isPlayerAttack) {
                this.gameState.playerHits.push(index);
                this.updateGameStatus("Acertou! Sua vez novamente!");
            } else {
                this.gameState.computerHits.push(index);
                this.updateGameStatus("O computador acertou seu navio!");
            }
            
            // Registrar o acerto no navio
            this.registerShipHit(index, isPlayerAttack);
            
            // Verificar se afundou um navio
            const sunkShip = this.checkSunkShip(index, isPlayerAttack);
            if (sunkShip) {
                this.updateGameStatus(`${isPlayerAttack ? 'Navio inimigo' : 'Seu'} ${sunkShip.name} afundou!`);
                this.markShipAsDestroyed(sunkShip.name, isPlayerAttack);
            }
            
            // Verificar vitória
            if (this.checkWinCondition(isPlayerAttack ? 'player' : 'computer')) {
                this.endGame(isPlayerAttack ? 'player' : 'computer');
                return;
            }
            
            // Se foi um acerto, o mesmo jogador joga novamente
            if (isPlayerAttack) {
                // Jogador joga novamente após acerto
                setTimeout(() => this.computerTurn(), 1000);
            } else {
                this.gameState.playerTurn = true;
            }
        } else {
            // Errou o alvo
            this.createSplashEffect(cell);
            cell.classList.add('miss');
            
            if (isPlayerAttack) {
                this.gameState.playerMisses.push(index);
                this.updateGameStatus("Água! Vez do computador.");
                this.gameState.playerTurn = false;
                setTimeout(() => this.computerTurn(), 1000);
            } else {
                this.gameState.computerMisses.push(index);
                this.updateGameStatus("O computador errou! Sua vez!");
                this.gameState.playerTurn = true;
            }
        }
    }
    
    registerShipHit(index, isPlayerAttack) {
        const ships = isPlayerAttack ? this.gameState.computerShips : this.gameState.playerShips;
        
        for (const ship of ships) {
            if (ship.positions.includes(index)) {
                ship.hits.push(index);
                break;
            }
        }
    }
    
    checkSunkShip(index, isPlayerAttack) {
        const ships = isPlayerAttack ? this.gameState.computerShips : this.gameState.playerShips;
        
        for (const ship of ships) {
            if (ship.positions.includes(index)) {
                // Verificar se todas as posições do navio foram atingidas
                const isSunk = ship.positions.every(pos => ship.hits.includes(pos));
                return isSunk ? ship : null;
            }
        }
        return null;
    }
    
    markShipAsDestroyed(shipName, isPlayerAttack) {
        const shipElements = this.shipsInfo.querySelectorAll('.ship-type');
        
        for (const element of shipElements) {
            if (element.dataset.shipName === shipName) {
                const shipCells = element.querySelectorAll('.ship-cell');
                shipCells.forEach(cell => {
                    cell.classList.add('destroyed');
                });
                break;
            }
        }
        
        // Marcar visualmente no grid (apenas para navios do jogador)
        if (!isPlayerAttack) {
            const ship = this.gameState.playerShips.find(s => s.name === shipName);
            if (ship) {
                ship.positions.forEach(index => {
                    const cell = this.playerGrid.children[index];
                    cell.style.backgroundColor = '#c53030'; // Vermelho mais escuro para navio afundado
                });
            }
        }
    }
    
    computerTurn() {
        if (this.gameState.gameOver || this.gameState.playerTurn) return;
        
        let index;
        let attempts = 0;
        
        // Estratégia da IA: atacar células adjacentes após um acerto
        if (this.gameState.computerHits.length > 0) {
            const potentialTargets = this.findSmartTargets();
            if (potentialTargets.length > 0) {
                index = potentialTargets[Math.floor(Math.random() * potentialTargets.length)];
            } else {
                index = this.findRandomTarget();
            }
        } else {
            index = this.findRandomTarget();
        }
        
        this.attackCell(index, 'computer');
    }
    
    findSmartTargets() {
        const targets = [];
        const lastHits = [...this.gameState.computerHits];
        
        // Para cada acerto recente, verificar células adjacentes
        lastHits.forEach(hitIndex => {
            const adjacent = this.getAdjacentCells(hitIndex);
            const validAdjacent = adjacent.filter(cell => 
                !this.gameState.computerHits.includes(cell) && 
                !this.gameState.computerMisses.includes(cell)
            );
            targets.push(...validAdjacent);
        });
        
        return targets;
    }
    
    findRandomTarget() {
        let index;
        let attempts = 0;
        
        do {
            index = Math.floor(Math.random() * this.gridSize * this.gridSize);
            attempts++;
        } while (
            (this.gameState.computerHits.includes(index) || 
             this.gameState.computerMisses.includes(index)) && 
            attempts < 100
        );
        
        // Fallback: encontrar qualquer célula não atacada
        if (attempts >= 100) {
            const allCells = Array.from({length: this.gridSize * this.gridSize}, (_, i) => i);
            const availableCells = allCells.filter(i => 
                !this.gameState.computerHits.includes(i) && 
                !this.gameState.computerMisses.includes(i)
            );
            
            if (availableCells.length > 0) {
                index = availableCells[Math.floor(Math.random() * availableCells.length)];
            }
        }
        
        return index;
    }
    
    getAdjacentCells(index) {
        const row = Math.floor(index / this.gridSize);
        const col = index % this.gridSize;
        const adjacent = [];
        
        if (row > 0) adjacent.push(index - this.gridSize); // Cima
        if (row < this.gridSize - 1) adjacent.push(index + this.gridSize); // Baixo
        if (col > 0) adjacent.push(index - 1); // Esquerda
        if (col < this.gridSize - 1) adjacent.push(index + 1); // Direita
        
        return adjacent;
    }
    
    checkWinCondition(winner) {
        const ships = winner === 'player' ? this.gameState.computerShips : this.gameState.playerShips;
        
        for (const ship of ships) {
            const isSunk = ship.positions.every(pos => ship.hits.includes(pos));
            if (!isSunk) return false;
        }
        
        return true;
    }
    
    endGame(winner) {
        this.gameState.gameOver = true;
        this.gameState.playerTurn = false;
        
        if (winner === 'player') {
            this.modalTitle.textContent = "Vitória! 🎉";
            this.modalMessage.textContent = "Parabéns! Você afundou toda a frota inimiga!";
            this.createVictoryEffects();
        } else {
            this.modalTitle.textContent = "Derrota! 💀";
            this.modalMessage.textContent = "O computador afundou todos os seus navios. Tente novamente!";
        }
        
        this.gameOverModal.style.display = 'flex';
    }
    
    resetGame() {
        this.gameState = {
            playerShips: [],
            computerShips: [],
            playerHits: [],
            playerMisses: [],
            computerHits: [],
            computerMisses: [],
            gameStarted: false,
            playerTurn: true,
            gameOver: false,
            placingShips: false
        };
        
        this.createGrids();
        this.updateShipsInfo();
        
        this.startBtn.disabled = false;
        this.resetBtn.disabled = true;
        this.autoPlaceBtn.disabled = false;
        
        this.updateGameStatus("Clique em 'Iniciar Jogo' para começar");
        this.gameOverModal.style.display = 'none';
    }
    
    updateGameStatus(message) {
        this.gameStatus.textContent = message;
    }
    
    createExplosionEffect(cell) {
        const explosion = document.createElement('div');
        explosion.className = 'explosion';
        cell.appendChild(explosion);
        
        setTimeout(() => {
            explosion.remove();
        }, 500);
    }
    
    createSplashEffect(cell) {
        const splash = document.createElement('div');
        splash.className = 'water-splash';
        cell.appendChild(splash);
        
        setTimeout(() => {
            splash.remove();
        }, 500);
    }
    
    createVictoryEffects() {
        // Criar efeitos de confete
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                this.createConfetti();
            }, i * 100);
        }
    }
    
    createConfetti() {
        const confetti = document.createElement('div');
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${randomColor};
            top: -10px;
            left: ${Math.random() * 100}vw;
            border-radius: 2px;
            animation: confettiFall ${Math.random() * 3 + 2}s linear forwards;
            z-index: 1001;
        `;
        
        document.body.appendChild(confetti);
        
        setTimeout(() => {
            confetti.remove();
        }, 5000);
    }
}

// Adicionar animação de confetti ao CSS dinamicamente
const confettiStyle = document.createElement('style');
confettiStyle.textContent = `
    @keyframes confettiFall {
        0% { transform: translateY(0) rotate(0deg); }
        100% { transform: translateY(100vh) rotate(360deg); }
    }
`;
document.head.appendChild(confettiStyle);

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    window.navalhanmaGame = new NavalhanmaGame();
});