document.addEventListener('DOMContentLoaded', function () {
    // --- MOCK DATA AND CONFIG ---
    // This object simulates the data you would get from your Raspberry Pi
    const MOCK_DATA = {
        ph: { value: 6.2, min: 5.5, max: 6.5 },
        ec: { value: 850, min: 700, max: 1000 },
        waterTemp: { value: 21, min: 18, max: 23 },
        airTemp: { value: 24, min: 20, max: 28 },
    };

    // --- DOM ELEMENT SELECTORS ---
    const pages = document.querySelectorAll('.page');
    const sidebarLinks = document.querySelectorAll('.sidebar__list-item');
    const menuButton = document.getElementById('menu-button');
    const gridContainer = document.querySelector('.grid-container');

    // --- PAGE NAVIGATION ---
    // This code handles switching between the "pages" of your application
    sidebarLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetPage = this.dataset.page;

            // Hide all pages
            pages.forEach(page => page.classList.add('hidden'));
            
            // Show the page that was clicked
            const activePage = document.getElementById(targetPage);
            if (activePage) {
                activePage.classList.remove('hidden');
            }

            // Update the 'active' style in the sidebar
            sidebarLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // --- SIDEBAR TOGGLE for mobile/tablet view ---
    menuButton.addEventListener('click', () => {
        gridContainer.classList.toggle('sidebar-hidden');
    });


    // --- DASHBOARD DATA SIMULATION ---
    // This function runs every 5 seconds to simulate live sensor readings
    function updateDashboard() {
        // Simulate slight data fluctuations for realism
        MOCK_DATA.ph.value = parseFloat((MOCK_DATA.ph.value + (Math.random() - 0.5) * 0.1).toFixed(1));
        MOCK_DATA.ec.value = parseInt(MOCK_DATA.ec.value + (Math.random() - 0.5) * 10);

        // Update the numbers on the dashboard cards
        document.getElementById('ph-value').textContent = MOCK_DATA.ph.value.toFixed(1);
        document.getElementById('ec-value').textContent = MOCK_DATA.ec.value;
        document.getElementById('water-temp-value').textContent = `${MOCK_DATA.waterTemp.value} °C`;
        document.getElementById('air-temp-value').textContent = `${MOCK_DATA.airTemp.value} °C`;

        // Update the status text (e.g., "Optimal") and check for alerts
        updateStatus('ph', MOCK_DATA.ph);
        updateStatus('ec', MOCK_DATA.ec);
        updateStatus('water-temp', MOCK_DATA.waterTemp);
        updateStatus('air-temp', MOCK_DATA.airTemp);
    }

    function updateStatus(id, data) {
        const statusEl = document.getElementById(`${id}-status`);
        let statusText = 'Optimal';
        // Check if the value is outside the ideal range
        if (data.value < data.min) {
            statusText = 'Too Low';
            createAlert('critical', `${id.replace('-', ' ')} is critically low!`);
        } else if (data.value > data.max) {
            statusText = 'Too High';
            createAlert('warning', `${id.replace('-', ' ')} is too high.`);
        }
        statusEl.textContent = `Status: ${statusText}`;
    }
    
    let alertCount = 0;
    function createAlert(type, message) {
        // This stops the alert list from getting too long
        if(alertCount > 5) return;

        const alertList = document.getElementById('alert-list');
        const alertItem = document.createElement('div');
        alertItem.className = `alert-item ${type}`;
        alertItem.innerHTML = `<strong>${type.charAt(0).toUpperCase() + type.slice(1)}:</strong> ${message} <span>(Just now)</span>`;
        
        // Remove the default "System is running optimally" message if it exists
        const defaultAlert = alertList.querySelector('.normal');
        if (defaultAlert) {
            alertList.innerHTML = '';
        }
        
        alertList.prepend(alertItem);
        alertCount++;
    }

    // Set the simulation to run every 5 seconds (5000 milliseconds)
    setInterval(updateDashboard, 5000);

    // --- CHARTS PAGE ---
    // This function creates a line chart using the Chart.js library
    function createChart(ctx, label, data, color) {
        return new Chart(ctx, {
            type: 'line',
            data: {
                labels: Array.from({ length: 12 }, (_, i) => `${11 - i}h ago`),
                datasets: [{
                    label: label,
                    data: data,
                    borderColor: color,
                    backgroundColor: `${color}33`, // semi-transparent fill
                    fill: true,
                    tension: 0.4, // Makes the line curvy
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false
                    }
                }
            }
        });
    }

    // Dummy historical data for the charts
    const phHistory = [6.2, 6.3, 6.3, 6.4, 6.2, 6.1, 6.0, 5.9, 6.1, 6.2, 6.3, 6.2];
    const ecHistory = [850, 860, 855, 870, 880, 865, 850, 840, 830, 845, 855, 850];
    const tempHistory = [21, 21, 21.5, 22, 22, 21.5, 21, 21, 20.5, 21, 21, 21];

    // Create the three charts
    createChart(document.getElementById('phChart').getContext('2d'), 'pH', phHistory, 'rgba(249, 115, 22, 1)');
    createChart(document.getElementById('ecChart').getContext('2d'), 'EC (PPM)', ecHistory, 'rgba(14, 165, 233, 1)');
    createChart(document.getElementById('tempChart').getContext('2d'), 'Temperature (°C)', tempHistory, 'rgba(239, 68, 68, 1)');


    // --- CONTROLS PAGE ---
    // Event listeners for the toggle switches and buttons
    document.getElementById('light-toggle').addEventListener('change', function() {
        console.log('Grow Lights Toggled:', this.checked ? 'ON' : 'OFF');
        // In a real app, you'd send this command to the Raspberry Pi
    });

    document.getElementById('fan-toggle').addEventListener('change', function() {
        console.log('Ventilation Fans Toggled:', this.checked ? 'ON' : 'OFF');
    });

    document.getElementById('pump-button').addEventListener('click', function() {
        console.log('Manual Pump Cycle Activated.');
        this.textContent = 'Pump Running...';
        this.disabled = true;
        // Simulate a 5-second pump run before re-enabling the button
        setTimeout(() => {
            this.textContent = 'Activate Pump';
            this.disabled = false;
        }, 5000); 
    });

    // --- JOURNAL PAGE ---
    document.getElementById('add-journal-entry').addEventListener('click', function() {
        const textArea = document.getElementById('journal-text');
        const entryText = textArea.value.trim();

        if (entryText === '') {
            alert('Please write something in the journal entry.');
            return;
        }

        const journalLog = document.getElementById('journal-log');
        const newEntry = document.createElement('div');
        newEntry.className = 'journal-entry';

        const date = new Date();
        const formattedDate = date.toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        });

        newEntry.innerHTML = `
            <p class="entry-date">${formattedDate}</p>
            <p class="entry-text">${entryText}</p>
        `;
        
        journalLog.prepend(newEntry);
        textArea.value = ''; // Clear the text area after submitting
    });
    
    // --- SETTINGS PAGE ---
    // Add event listeners to all 'Save' buttons on the settings page
    document.querySelectorAll('#settings .control-button').forEach(button => {
        button.addEventListener('click', function() {
            const card = this.closest('.setting-card');
            const title = card.querySelector('h3').textContent.trim();
            console.log(`Saving settings for: ${title}`);
            // In a real app, you would collect the input values here and send them to the backend
            alert(`${title} settings saved! (This is a demo. Check the console for details)`);
        });
    });

});