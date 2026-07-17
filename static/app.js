document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('totp-form');
    const resultContainer = document.getElementById('result-container');
    const errorContainer = document.getElementById('error-container');
    const tokenValue = document.getElementById('token-value');
    const validityWindow = document.getElementById('validity-window');
    const countdownTimer = document.getElementById('countdown-timer');
    const errorMessage = document.getElementById('error-message');

    let countdownInterval;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Reset view
        resultContainer.classList.add('hidden');
        errorContainer.classList.add('hidden');
        clearInterval(countdownInterval);

        const secret = document.getElementById('secret').value;
        const period = parseInt(document.getElementById('period').value);
        const datetimeInput = document.getElementById('datetime').value;

        let timestamp = null;
        if (datetimeInput) {
            timestamp = Math.floor(new Date(datetimeInput).getTime() / 1000);
        }

        const payload = {
            secret: secret,
            period: period,
            timestamp: timestamp
        };

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Error al generar el token');
            }

            displayResult(data);

        } catch (error) {
            errorMessage.textContent = error.message;
            errorContainer.classList.remove('hidden');
        }
    });

    function displayResult(data) {
        const { token, valid_from, valid_until } = data;

        tokenValue.textContent = token;

        const dateFrom = new Date(valid_from * 1000);
        const dateUntil = new Date(valid_until * 1000);

        const timeStringFrom = dateFrom.toLocaleTimeString();
        const timeStringUntil = dateUntil.toLocaleTimeString();

        validityWindow.textContent = `Válido desde ${timeStringFrom} hasta ${timeStringUntil}`;

        resultContainer.classList.remove('hidden');

        startCountdown(valid_until);
    }

    function startCountdown(validUntil) {
        function updateCountdown() {
            const now = Math.floor(Date.now() / 1000);
            const remaining = validUntil - now;

            if (remaining > 0) {
                countdownTimer.textContent = remaining;
            } else {
                countdownTimer.textContent = '0';
                clearInterval(countdownInterval);
                tokenValue.style.color = 'var(--error-color)';
                tokenValue.style.textDecoration = 'line-through';
                validityWindow.textContent = "El token ha expirado";
            }
        }

        tokenValue.style.color = 'var(--primary-color)';
        tokenValue.style.textDecoration = 'none';
        updateCountdown();
        countdownInterval = setInterval(updateCountdown, 1000);
    }
});