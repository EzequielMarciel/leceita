document.addEventListener('DOMContentLoaded', () => {
    const elements = {
        puzzleBoard: document.getElementById('puzzle-board'),
        shuffleButton: document.getElementById('shuffle-button'),
        resetButton: document.getElementById('reset-button'),
        winModal: document.getElementById('win-modal'),
        closeModalButton: document.getElementById('close-modal'),
    };
    const config = {
        imagePath: 'icon.png',
        gridSize: 3,
        boardSize:500
    };
    const { puzzleBoard, winModal } = elements;
    const { gridSize, boardSize, imagePath } = config;
    const totalTiles = gridSize * gridSize;
    const tilesSize = boardSize / gridSize;
    let tiles = [];
    let emptyTilesIndex = totalTiles - 1;

    // --- Set board dimensions ---
    Object.assign(puzzleBoard.style, {
        width: `${boardSize}px`,
        height: `${boardSize}px`,
        gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
        gridTemplateRows: `repeat(${gridSize}, 1fr)`
    });

    // --- Helper functions ---
    const getPosition = index => ({
        row: Math.floor(index / gridSize),
        col: index % gridSize,
        bgx: -(index % gridSize) * tilesSize,
        bgy: -Math.floor(index / gridSize) * tilesSize
    });

    const createTile = (index) => {
        const tile = document.createElement('div');
        const { bgx, bgy } = getPosition(index);

        tile.className = 'puzzle-tile';
        tile.dataset.position = tile.dataset.currentPosition = index;

        Object.assign(tile.style, {
            width: `${tilesSize}px`,
            height: `${tilesSize}px`,
            backgroundImage: `url(${imagePath})`,
            backgroundPosition: `${bgx}px ${bgy}px`,
            backgroundSize: `${boardSize}px`
        });

        if(index === emptyTilesIndex) {
            tile.classList.add('empty');
            tile.style.backgroundImage = 'none';
        }

        tile.addEventListener('click', handleTileClick);
        return tile;
    };

    // --- Game functions ---
    function initializePuzzle() {
        puzzleBoard.innerHTML = '';
        tiles = Array.from({length:totalTiles }, (_, i) => {
            const tile = createTile(i);
            puzzleBoard.appendChild(tile);
            return tile;
        });
        shufflePuzzle();
    }

    function handleTileClick(e) {
        const clickedTile = e.target;
        if(clickedTile.classList.contains('empty')) return;

        const clickedIndex = +clickedTile.dataset.currentPosition;
        const { row: clickedRow, col: clickedCol }
        = getPosition(clickedIndex);
        const { row: emptyRow, col: emptyCol }
        = getPosition(emptyTilesIndex);

        const isAdjacent = (Math.abs(clickedRow - 
            emptyRow) === 1 && clickedCol === 
            emptyCol) || 
                        (Math.abs(clickedCol - 
                            emptyCol) === 1 && clickedRow === emptyRow);
        if (isAdjacent) {
            swapTiles(clickedIndex,emptyTilesIndex);
            if (checkWin()) showWinModal();
        }
    }
    function swapTiles(index1, index2){
        const tile1 = tiles.find
            (t => +t.dataset.currentPosition === index1);
        const tile2 = tiles.find
            (t => +t.dataset.currentPosition === index2);
        if(!tile1 || !tile2) return;
            [tile1.style.order, tile2.style.order]
             = [tile2.style.order, tile1.style.order];
            [tile1.dataset.currentPosition, tile2.dataset.currentPosition]
             = [index2, index1];
        emptyTilesIndex = index1;
    }
    function shufflePuzzle() {
        let currentPositions =
        Array.from({ length: totalTiles }, (_, i) => i);
        // Fisher-Yates shuffle
        for (let i = currentPositions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [currentPositions[i], currentPositions[j]] 
            = [currentPositions[j], currentPositions[i]];
        }
        // Ensure empty tile is at the end for solvability
        const emptyPos = currentPositions.indexOf(totalTiles - 1);
        if(emptyPos !== totalTiles - 1) {
            [currentPositions[emptyPos], currentPositions[totalTiles - 1]] 
            = [currentPositions[totalTiles - 1],  currentPositions[emptyPos]];
        }
        // Apply shuffled positions
        tiles.forEach((tile, i) => {
            const newPos = currentPositions[i];
            tile.style.order = tile.dataset.currentPosition = newPos;
            if(newPos === totalTiles - 1) {
                tile.classList.add('empty');
                tile.style.backgroundImage = 'none';
                emptyTilesIndex = newPos;
            } else {
                tile.classList.remove('empty');
                const { bgx, bgy } = getPosition(i);
                Object.assign(tile.style, {
                    backgroundImage: `url(${imagePath})`,
                    backgroundPosition: `${bgx}px ${bgy}px`
                });
            }
        });
    }
    const checkWin = () => 
        tiles.every(tile => +tile.dataset.currentPosition 
            === +tile.dataset.position);
    const showWinModal = () => winModal.style.display = 'flex';
    const hideWinModal = () => {
        winModal.style.display = 'none';
        resetGame();
    };
    function resetGame() {
        puzzleBoard.innerHTML = '';
        tiles = Array.from({ length: totalTiles }, (_, i) => {
            const tile = createTile(i);
            tile.style.order = 1;
            puzzleBoard.appendChild(tile)
            return tile;
        });
        emptyTilesIndex = totalTiles - 1;
    }
    // --- Event listeners ---
    elements.shuffleButton.addEventListener('click', shufflePuzzle);
    elements.resetButton.addEventListener('click',resetGame);
    elements.closeModalButton.addEventListener('click', hideWinModal);
    // --- Initialization ---
    initializePuzzle();
});