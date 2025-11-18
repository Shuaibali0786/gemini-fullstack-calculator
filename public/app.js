document.addEventListener('DOMContentLoaded', () => {
    const numberAInput = document.getElementById('numberA');
    const numberBInput = document.getElementById('numberB');
    const operationButtons = document.querySelectorAll('.operations button');
    const calculateBtn = document.getElementById('calculateBtn');
    const clearInputsBtn = document.getElementById('clearInputsBtn');
    const resultSpan = document.getElementById('result');
    const errorMessage = document.getElementById('errorMessage');
    const historyList = document.getElementById('historyList');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');

    let selectedOperation = 'add'; // Default operation

    // Function to update the selected operation visually
    const updateSelectedOperation = (op) => {
        operationButtons.forEach(button => {
            if (button.dataset.op === op) {
                button.classList.add('selected');
            } else {
                button.classList.remove('selected');
            }
        });
        selectedOperation = op;
    };

    // Initialize selected operation
    updateSelectedOperation(selectedOperation);

    // Event listeners for operation buttons
    operationButtons.forEach(button => {
        button.addEventListener('click', () => {
            updateSelectedOperation(button.dataset.op);
        });
    });

    // Function to perform calculation
    const performCalculation = async () => {
        errorMessage.textContent = ''; // Clear previous errors
        resultSpan.textContent = ''; // Clear previous result

        const a = parseFloat(numberAInput.value);
        const b = parseFloat(numberBInput.value);

        // Frontend validation (basic)
        if (isNaN(a) || isNaN(b)) {
            errorMessage.textContent = 'Please enter valid numbers for both inputs.';
            return;
        }

        try {
            const response = await fetch('/api/calc', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ a, b, op: selectedOperation }),
            });

            const data = await response.json();

            if (response.ok) {
                resultSpan.textContent = data.result;
                fetchHistory(); // Refresh history after successful calculation
            } else {
                errorMessage.textContent = data.error || 'An unknown error occurred.';
            }
        } catch (error) {
            console.error('Error during calculation:', error);
            errorMessage.textContent = 'Failed to connect to the server.';
        }
    };

    // Event listener for Calculate button
    calculateBtn.addEventListener('click', performCalculation);

    // Event listener for Clear Inputs button
    clearInputsBtn.addEventListener('click', () => {
        numberAInput.value = '0';
        numberBInput.value = '0';
        resultSpan.textContent = '';
        errorMessage.textContent = '';
        updateSelectedOperation('add'); // Reset to default operation
    });

    // Function to fetch and display history
    const fetchHistory = async () => {
        try {
            const response = await fetch('/api/history');
            const history = await response.json();

            historyList.innerHTML = ''; // Clear existing history

            if (history.length === 0) {
                const li = document.createElement('li');
                li.textContent = 'No history yet.';
                historyList.appendChild(li);
                return;
            }

            history.forEach(entry => {
                const li = document.createElement('li');
                const date = new Date(entry.timestamp).toLocaleString();
                li.textContent = `${entry.operation} = ${entry.result} (${date})`;
                historyList.appendChild(li);
            });
        } catch (error) {
            console.error('Error fetching history:', error);
            const li = document.createElement('li');
            li.textContent = 'Failed to load history.';
            historyList.appendChild(li);
        }
    };

    // Event listener for Clear History button
    clearHistoryBtn.addEventListener('click', async () => {
        try {
            const response = await fetch('/api/history', {
                method: 'DELETE',
            });
            const data = await response.json();
            if (response.ok && data.ok) {
                fetchHistory(); // Refresh history after clearing
            } else {
                errorMessage.textContent = data.error || 'Failed to clear history.';
            }
        } catch (error) {
            console.error('Error clearing history:', error);
            errorMessage.textContent = 'Failed to connect to the server to clear history.';
        }
    });

    // Support keyboard input for numbers and operations
    document.addEventListener('keydown', (event) => {
        const key = event.key;

        // Allow number input
        if (key >= '0' && key <= '9' || key === '.') {
            // If an input is focused, let it handle the input
            if (document.activeElement === numberAInput || document.activeElement === numberBInput) {
                return;
            }
            // Otherwise, focus on numberAInput and append the key
            if (numberAInput.value === '0' && key !== '.') {
                numberAInput.value = key;
            } else {
                numberAInput.value += key;
            }
            numberAInput.focus(); // Keep focus for continuous input
        }

        // Operations
        if (key === '+' || key === '-' || key === '*' || key === '/') {
            let op;
            switch (key) {
                case '+': op = 'add'; break;
                case '-': op = 'sub'; break;
                case '*': op = 'mul'; break;
                case '/': op = 'div'; break;
            }
            updateSelectedOperation(op);
            event.preventDefault(); // Prevent default browser actions for /
        }

        // Enter key to calculate
        if (key === 'Enter') {
            performCalculation();
            event.preventDefault(); // Prevent form submission if any
        }

        // Escape key to clear inputs
        if (key === 'Escape') {
            clearInputsBtn.click();
        }
    });

    // Initial fetch of history when the page loads
    fetchHistory();
});
