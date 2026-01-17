// ============================================
// VARIABLES (Storage for our data)
// ============================================

let population = [];        // Array to store all balls in population
let sample = [];            // Array to store sampled balls
let populationStats = {     // Statistics about population
    red: 0,
    black: 0,
    total: 0
};
let sampleStats = {         // Statistics about sample
    red: 0,
    black: 0,
    total: 0
};

// ============================================
// GET ELEMENTS FROM HTML (DOM Elements)
// ============================================

const populationContainer = document.getElementById('population-container');
const sampleContainer = document.getElementById('sample-container');
const generateBtn = document.getElementById('generate-btn');
const sampleBtn = document.getElementById('sample-btn');
const resetBtn = document.getElementById('reset-btn');
const populationSizeInput = document.getElementById('population-size');
const populationSizeDisplay = document.getElementById('population-size-display');
const redPercentageInput = document.getElementById('red-percentage');
const redPercentageDisplay = document.getElementById('red-percentage-display');
const sampleSizeInput = document.getElementById('sample-size');
const sampleSizeDisplay = document.getElementById('sample-size-display');
const resultsDiv = document.getElementById('results');
const resultsContent = document.getElementById('results-content');
const populationChart = document.getElementById('population-chart');
const sampleChart = document.getElementById('sample-chart');
const populationVisualMode = document.getElementById('population-visual-mode');
const sampleVisualMode = document.getElementById('sample-visual-mode');
const fastForwardCheckbox = document.getElementById('fast-forward');
const populationHeader = document.getElementById('population-header');
const populationContent = document.getElementById('population-content');
const populationCollapseBtn = document.getElementById('population-collapse-btn');
const populationSection = document.querySelector('.population-section');
const pythonSection = document.querySelector('.python-section');
const pythonHeader = document.getElementById('python-header');
const pythonCollapseBtn = document.getElementById('python-collapse-btn');
const pythonCodeInput = document.getElementById('python-code');
const useCustomSamplingCheckbox = document.getElementById('use-custom-sampling');
const testPythonBtn = document.getElementById('test-python-btn');
const pythonStatus = document.getElementById('python-status');

// Threshold for switching between ball display and chart display
const BALL_DISPLAY_THRESHOLD = 1000;

// Fast forward mode (skip animations)
let fastForwardMode = false;

// Pyodide instance for running Python code
let pyodide = null;
let pythonFunctionReady = false;

// ============================================
// EVENT LISTENERS (What happens when user clicks)
// ============================================

// When user changes red percentage slider, update the display
redPercentageInput.addEventListener('input', function() {
    redPercentageDisplay.textContent = this.value + '%';
});

// When user changes population size, update the display
populationSizeInput.addEventListener('input', function() {
    const value = parseInt(this.value);
    populationSizeDisplay.textContent = formatNumber(value);
});

// When user changes sample size, update the display
sampleSizeInput.addEventListener('input', function() {
    const value = parseInt(this.value);
    sampleSizeDisplay.textContent = formatNumber(value);
});

// When user toggles fast-forward mode
fastForwardCheckbox.addEventListener('change', function() {
    fastForwardMode = this.checked;
});

// When user toggles custom Python sampling
useCustomSamplingCheckbox.addEventListener('change', function() {
    if (this.checked && !pythonFunctionReady) {
        pythonStatus.textContent = '⚠️ Please test your Python function first!';
        pythonStatus.className = 'python-status error';
        this.checked = false;
    }
});

// Toggle Python section collapse
pythonHeader.addEventListener('click', function(e) {
    if (e.target === pythonCollapseBtn || e.target.closest('.collapse-btn')) {
        return;
    }
    togglePythonSection();
});

pythonCollapseBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    togglePythonSection();
});

function togglePythonSection() {
    pythonSection.classList.toggle('collapsed');
}

// Initialize Pyodide when page loads
async function initializePyodide() {
    try {
        pythonStatus.textContent = '⏳ Loading Python interpreter...';
        pythonStatus.className = 'python-status info';
        
        pyodide = await loadPyodide({
            indexURL: "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/"
        });
        
        pythonStatus.textContent = '✅ Python interpreter ready!';
        pythonStatus.className = 'python-status success';
        
        // Load random module
        await pyodide.loadPackage("micropip");
    } catch (error) {
        pythonStatus.textContent = '❌ Failed to load Python: ' + error.message;
        pythonStatus.className = 'python-status error';
    }
}

// Test Python function
testPythonBtn.addEventListener('click', async function() {
    if (!pyodide) {
        pythonStatus.textContent = '⏳ Python interpreter not ready yet...';
        pythonStatus.className = 'python-status info';
        await initializePyodide();
        return;
    }
    
    const code = pythonCodeInput.value.trim();
    if (!code) {
        pythonStatus.textContent = '⚠️ Please enter Python code!';
        pythonStatus.className = 'python-status error';
        return;
    }
    
    try {
        // Clear previous function
        pyodide.runPython(`
try:
    del sample_balls
except:
    pass
`);
        
        // Load the user's function
        pyodide.runPython(code);
        
        // Test the function with sample parameters
        const testResult = pyodide.runPython(`
import random
random.seed(42)  # For reproducible test
test_result = sample_balls(100, 60, 40, 10)
test_result
`);
        
        // Validate result
        if (!Array.isArray(testResult.toJs())) {
            throw new Error('Function must return a list');
        }
        
        const resultArray = testResult.toJs();
        if (resultArray.length !== 10) {
            throw new Error(`Function returned ${resultArray.length} indices, expected 10`);
        }
        
        if (resultArray.some(idx => idx < 0 || idx >= 100)) {
            throw new Error('Function returned invalid indices (must be 0-99)');
        }
        
        pythonFunctionReady = true;
        pythonStatus.textContent = `✅ Function test passed! Returned ${resultArray.length} indices: [${resultArray.slice(0, 5).join(', ')}...]`;
        pythonStatus.className = 'python-status success';
        
        // Enable custom sampling checkbox
        useCustomSamplingCheckbox.disabled = false;
        
    } catch (error) {
        pythonFunctionReady = false;
        pythonStatus.textContent = '❌ Error: ' + error.message;
        pythonStatus.className = 'python-status error';
        useCustomSamplingCheckbox.checked = false;
    }
});

// Initialize Pyodide on page load
initializePyodide();

// Toggle population section collapse
populationHeader.addEventListener('click', function(e) {
    // Don't toggle if clicking the button directly (it has its own handler)
    if (e.target === populationCollapseBtn || e.target.closest('.collapse-btn')) {
        return;
    }
    togglePopulationSection();
});

populationCollapseBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    togglePopulationSection();
});

function togglePopulationSection() {
    populationSection.classList.toggle('collapsed');
}

// When user clicks "Generate Population" button
generateBtn.addEventListener('click', generatePopulation);

// When user clicks "Take Sample" button
sampleBtn.addEventListener('click', takeSample);

// When user clicks "Reset" button
resetBtn.addEventListener('click', resetEverything);

// ============================================
// FUNCTION: Generate Population
// ============================================

function generatePopulation() {
    // Clear previous population
    population = [];
    sample = [];
    populationContainer.innerHTML = '';
    sampleContainer.innerHTML = '';
    resultsDiv.classList.add('hidden');
    
    // Get values from inputs
    const size = parseInt(populationSizeInput.value);
    const redPercent = parseInt(redPercentageInput.value);
    
    // Calculate how many red and black balls we need
    const redCount = Math.round(size * redPercent / 100);
    const blackCount = size - redCount;
    
    // Update statistics
    populationStats = {
        red: redCount,
        black: blackCount,
        total: size
    };
    
    // For large populations, we don't create individual ball objects
    // Instead, we just track the counts and use visual charts
    if (size <= BALL_DISPLAY_THRESHOLD) {
        // Small population: create individual ball objects
        for (let i = 0; i < redCount; i++) {
            population.push({ type: 'red', id: i });
        }
        for (let i = 0; i < blackCount; i++) {
            population.push({ type: 'black', id: redCount + i });
        }
        shuffleArray(population);
        displayPopulation();
    } else {
        // Large population: use chart visualization
        // We'll create a virtual population for sampling purposes
        // but display it as a chart
        displayPopulationChart();
    }
    
    // Update statistics display
    updateStats();
    
    // Initialize comparison chart
    updateComparisonChart();
    
    // Enable the sample button
    sampleBtn.disabled = false;
}

// ============================================
// FUNCTION: Shuffle Array (Randomize order)
// ============================================

function shuffleArray(array) {
    // Fisher-Yates shuffle algorithm
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// ============================================
// FUNCTION: Display Population Visually (Small Populations)
// ============================================

function displayPopulation() {
    // Hide chart, show ball container
    populationChart.classList.add('hidden');
    populationContainer.classList.remove('hidden');
    populationVisualMode.textContent = `Showing ${populationStats.total} individual balls`;
    
    populationContainer.innerHTML = '';
    
    population.forEach((ball, index) => {
        // Create a div element for each ball
        const ballElement = document.createElement('div');
        ballElement.className = `ball ${ball.type}`;
        ballElement.textContent = ball.type === 'red' ? 'R' : 'B';
        ballElement.dataset.index = index;  // Store index for later reference
        
        // Add animation delay so balls appear one by one
        ballElement.style.animationDelay = (index * 0.01) + 's';
        
        populationContainer.appendChild(ballElement);
    });
}

// ============================================
// FUNCTION: Display Population Chart (Large Populations)
// ============================================

function displayPopulationChart() {
    // Hide ball container, show chart
    populationContainer.classList.add('hidden');
    populationChart.classList.remove('hidden');
    populationVisualMode.textContent = `Large population: ${formatNumber(populationStats.total)} balls shown as distribution chart`;
    
    const redPercent = (populationStats.red / populationStats.total) * 100;
    const blackPercent = (populationStats.black / populationStats.total) * 100;
    
    // Animate the bars
    setTimeout(() => {
        document.getElementById('pop-red-bar').style.width = redPercent + '%';
        document.getElementById('pop-black-bar').style.width = blackPercent + '%';
        
        // Update bar values
        document.querySelector('#pop-red-bar .bar-value').textContent = formatNumber(populationStats.red);
        document.querySelector('#pop-black-bar .bar-value').textContent = formatNumber(populationStats.black);
    }, 100);
}

// ============================================
// FUNCTION: Take Sample (Random Sampling)
// ============================================

async function takeSample() {
    // Disable button during sampling
    sampleBtn.disabled = true;
    
    // Clear previous sample
    sample = [];
    sampleContainer.innerHTML = '';
    resultsDiv.classList.add('hidden');
    
    // Get sample size
    const sampleSize = parseInt(sampleSizeInput.value);
    const populationSize = populationStats.total;
    
    // For large populations, use efficient random sampling without creating all objects
    if (populationSize > BALL_DISPLAY_THRESHOLD) {
        await takeSampleLargePopulation(sampleSize);
    } else {
        await takeSampleSmallPopulation(sampleSize);
    }
    
    // Calculate sample statistics
    calculateSampleStats();
    
    // Update display
    updateStats();
    updateComparisonChart();
    
    // Show results/analysis
    showResults();
    
    // Re-enable button
    sampleBtn.disabled = false;
}

// ============================================
// FUNCTION: Take Sample for Small Population
// ============================================

async function takeSampleSmallPopulation(sampleSize) {
    // Check if using custom Python sampling function
    if (useCustomSamplingCheckbox.checked && pythonFunctionReady && pyodide) {
        await takeSampleWithPython(sampleSize);
        // Show sample as balls
        sampleChart.classList.add('hidden');
        sampleContainer.classList.remove('hidden');
        if (fastForwardMode) {
            sampleVisualMode.textContent = `Fast-forwarded: Showing ${sample.length} sampled balls`;
        } else {
            sampleVisualMode.textContent = `Showing ${sample.length} sampled balls`;
        }
        return;
    }
    
    // Create a copy of population to avoid modifying original
    const availableBalls = [...population];
    
    // Random sampling: pick random balls one by one
    for (let i = 0; i < sampleSize && availableBalls.length > 0; i++) {
        // Pick a random index from available balls
        const randomIndex = Math.floor(Math.random() * availableBalls.length);
        
        // Get the selected ball
        const selectedBall = availableBalls.splice(randomIndex, 1)[0];
        
        // Add to sample
        sample.push(selectedBall);
        
        // Find the ball element in the population display
        const ballElements = populationContainer.querySelectorAll('.ball');
        const originalIndex = population.findIndex(b => b.id === selectedBall.id);
        const ballElement = ballElements[originalIndex];
        
        if (ballElement) {
            if (fastForwardMode) {
                // Fast forward: skip animations, just add to sample
                ballElement.style.opacity = '0.5';
                const sampleBall = document.createElement('div');
                sampleBall.className = `ball ${selectedBall.type}`;
                sampleBall.textContent = selectedBall.type === 'red' ? 'R' : 'W';
                sampleContainer.appendChild(sampleBall);
            } else {
                // Normal mode: animate the sampling
                // Animate: highlight the ball being sampled
                ballElement.classList.add('sampling');
                
                // Wait a bit for animation
                await sleep(300);
                
                // Animate: move ball to sample area
                await animateBallToSample(ballElement, selectedBall);
                
                // Small delay between samples
                await sleep(200);
            }
        }
    }
    
    // Show sample as balls
    sampleChart.classList.add('hidden');
    sampleContainer.classList.remove('hidden');
    if (fastForwardMode) {
        sampleVisualMode.textContent = `Fast-forwarded: Showing ${sample.length} sampled balls`;
    } else {
        sampleVisualMode.textContent = `Showing ${sample.length} sampled balls`;
    }
}

// ============================================
// FUNCTION: Take Sample for Large Population
// ============================================

async function takeSampleLargePopulation(sampleSize) {
    // Check if using custom Python sampling function
    if (useCustomSamplingCheckbox.checked && pythonFunctionReady && pyodide) {
        await takeSampleWithPython(sampleSize);
        return;
    }
    
    // For large populations, we sample directly from the distribution
    // without creating individual objects
    const redCount = populationStats.red;
    const blackCount = populationStats.black;
    const total = populationStats.total;
    
    let sampledRed = 0;
    let sampledBlack = 0;
    
    // Show progress indicator
    sampleChart.classList.add('hidden');
    sampleContainer.classList.remove('hidden');
    sampleVisualMode.textContent = `Sampling ${formatNumber(sampleSize)} balls from ${formatNumber(total)}...`;
    sampleContainer.innerHTML = '<div style="text-align: center; padding: 20px; color: #667eea; font-size: 1.2em;">Sampling in progress...</div>';
    
    // Random sampling: each ball has probability proportional to its count
    for (let i = 0; i < sampleSize; i++) {
        // Random number between 0 and total
        const random = Math.random() * total;
        
        if (random < redCount) {
            sampledRed++;
            sample.push({ type: 'red', id: i });
        } else {
            sampledBlack++;
            sample.push({ type: 'black', id: i });
        }
        
        // Update progress every 100 samples (or more frequently if not fast-forward)
        if (!fastForwardMode && ((i + 1) % 100 === 0 || i === sampleSize - 1)) {
            sampleVisualMode.textContent = `Sampled ${formatNumber(i + 1)} of ${formatNumber(sampleSize)} balls...`;
            await sleep(10); // Small delay for UI update
        } else if (fastForwardMode && (i + 1) % 1000 === 0) {
            // In fast-forward, update less frequently
            sampleVisualMode.textContent = `Sampled ${formatNumber(i + 1)} of ${formatNumber(sampleSize)} balls...`;
        }
    }
    
    // Final update
    if (fastForwardMode) {
        sampleVisualMode.textContent = `Sampled ${formatNumber(sampleSize)} balls`;
    }
    
    // Display sample as chart
    displaySampleChart();
}

// ============================================
// FUNCTION: Display Sample Chart
// ============================================

function displaySampleChart() {
    // Hide ball container, show chart
    sampleContainer.classList.add('hidden');
    sampleChart.classList.remove('hidden');
    sampleVisualMode.textContent = `Sample of ${formatNumber(sampleStats.total)} balls shown as distribution chart`;
    
    const redPercent = sampleStats.total > 0 ? (sampleStats.red / sampleStats.total) * 100 : 0;
    const blackPercent = sampleStats.total > 0 ? (sampleStats.black / sampleStats.total) * 100 : 0;
    
    // Animate the bars
    setTimeout(() => {
        document.getElementById('sample-red-bar').style.width = redPercent + '%';
        document.getElementById('sample-black-bar').style.width = blackPercent + '%';
        
        // Update bar values
        document.querySelector('#sample-red-bar .bar-value').textContent = formatNumber(sampleStats.red);
        document.querySelector('#sample-black-bar .bar-value').textContent = formatNumber(sampleStats.black);
    }, 100);
}

// ============================================
// FUNCTION: Take Sample Using Python Function
// ============================================

async function takeSampleWithPython(sampleSize) {
    const total = populationStats.total;
    const redCount = populationStats.red;
    const blackCount = populationStats.black;
    
    try {
        // Show progress
        sampleChart.classList.add('hidden');
        sampleContainer.classList.remove('hidden');
        sampleVisualMode.textContent = `Using Python function to sample ${formatNumber(sampleSize)} balls...`;
        sampleContainer.innerHTML = '<div style="text-align: center; padding: 20px; color: #667eea; font-size: 1.2em;">Running Python sampling function...</div>';
        
        // Call Python function
        const sampledIndices = pyodide.runPython(`
import random
random.seed()  # Use current time for randomness
sampled_indices = sample_balls(${total}, ${redCount}, ${blackCount}, ${sampleSize})
sampled_indices
`).toJs();
        
        // Convert indices to ball objects based on population structure
        if (total <= BALL_DISPLAY_THRESHOLD) {
            // Small population: use actual population array
            sampledIndices.forEach((idx, i) => {
                if (idx < population.length) {
                    sample.push(population[idx]);
                }
            });
        } else {
            // Large population: determine type based on index
            sampledIndices.forEach((idx, i) => {
                if (idx < redCount) {
                    sample.push({ type: 'red', id: idx });
                } else {
                    sample.push({ type: 'black', id: idx });
                }
            });
        }
        
        sampleVisualMode.textContent = `Python function sampled ${formatNumber(sample.length)} balls`;
        
    } catch (error) {
        pythonStatus.textContent = '❌ Python sampling error: ' + error.message;
        pythonStatus.className = 'python-status error';
        // Fall back to default sampling
        await takeSampleLargePopulation(sampleSize);
    }
}

// ============================================
// FUNCTION: Animate Ball Moving to Sample Area
// ============================================

function animateBallToSample(originalElement, ball) {
    return new Promise((resolve) => {
        if (fastForwardMode) {
            // Fast forward: skip animation, just add ball
            originalElement.classList.remove('sampling');
            originalElement.style.opacity = '0.5';
            
                const sampleBall = document.createElement('div');
                sampleBall.className = `ball ${ball.type}`;
                sampleBall.textContent = ball.type === 'red' ? 'R' : 'B';
                sampleContainer.appendChild(sampleBall);
            
            resolve();
            return;
        }
        
        // Normal mode: animate the ball movement
        // Get positions
        const originalRect = originalElement.getBoundingClientRect();
        const sampleRect = sampleContainer.getBoundingClientRect();
        
        // Calculate distance to move
        const moveX = sampleRect.left - originalRect.left;
        const moveY = sampleRect.top - originalRect.top;
        
        // Create a clone of the ball for animation
        const clone = originalElement.cloneNode(true);
        clone.style.position = 'fixed';
        clone.style.left = originalRect.left + 'px';
        clone.style.top = originalRect.top + 'px';
        clone.style.zIndex = '10000';
        document.body.appendChild(clone);
        
        // Remove highlight from original
        originalElement.classList.remove('sampling');
        originalElement.style.opacity = '0.5';
        
        // Animate clone
        clone.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
        clone.style.transform = `translate(${moveX}px, ${moveY}px) scale(1.2)`;
        
        setTimeout(() => {
            // Remove clone
            clone.remove();
            
            // Add ball to sample container
                const sampleBall = document.createElement('div');
                sampleBall.className = `ball ${ball.type}`;
                sampleBall.textContent = ball.type === 'red' ? 'R' : 'B';
                sampleContainer.appendChild(sampleBall);
            
            resolve();
        }, 800);
    });
}

// ============================================
// FUNCTION: Calculate Sample Statistics
// ============================================

function calculateSampleStats() {
    sampleStats = {
        red: sample.filter(b => b.type === 'red').length,
        black: sample.filter(b => b.type === 'black').length,
        total: sample.length
    };
}

// ============================================
// FUNCTION: Update Statistics Display
// ============================================

function updateStats() {
    // Update population stats with formatted numbers
    document.getElementById('pop-red').textContent = formatNumber(populationStats.red);
    document.getElementById('pop-black').textContent = formatNumber(populationStats.black);
    document.getElementById('pop-total').textContent = formatNumber(populationStats.total);
    
    // Update sample stats with formatted numbers
    document.getElementById('sample-red').textContent = formatNumber(sampleStats.red);
    document.getElementById('sample-black').textContent = formatNumber(sampleStats.black);
    document.getElementById('sample-total').textContent = formatNumber(sampleStats.total);
    
    // Calculate and display accuracy
    if (sampleStats.total > 0) {
        const popRedPercent = (populationStats.red / populationStats.total) * 100;
        const sampleRedPercent = (sampleStats.red / sampleStats.total) * 100;
        const accuracy = 100 - Math.abs(popRedPercent - sampleRedPercent);
        
        document.getElementById('accuracy').textContent = accuracy.toFixed(1) + '%';
    } else {
        document.getElementById('accuracy').textContent = '-';
    }
}

// ============================================
// FUNCTION: Update Comparison Chart
// ============================================

function updateComparisonChart() {
    if (populationStats.total === 0) return;
    
    const popRedPercent = (populationStats.red / populationStats.total) * 100;
    const popBlackPercent = (populationStats.black / populationStats.total) * 100;
    
    const sampleRedPercent = sampleStats.total > 0 ? (sampleStats.red / sampleStats.total) * 100 : 0;
    const sampleBlackPercent = sampleStats.total > 0 ? (sampleStats.black / sampleStats.total) * 100 : 0;
    
    // Update population bars
    setTimeout(() => {
        document.getElementById('comp-pop-red').style.width = popRedPercent + '%';
        document.getElementById('comp-pop-black').style.width = popBlackPercent + '%';
        
        // Update sample bars
        document.getElementById('comp-sample-red').style.width = sampleRedPercent + '%';
        document.getElementById('comp-sample-black').style.width = sampleBlackPercent + '%';
    }, 100);
}

// ============================================
// FUNCTION: Show Results/Analysis
// ============================================

function showResults() {
    resultsDiv.classList.remove('hidden');
    
    const popRedPercent = (populationStats.red / populationStats.total) * 100;
    const sampleRedPercent = sampleStats.total > 0 ? (sampleStats.red / sampleStats.total) * 100 : 0;
    const difference = Math.abs(popRedPercent - sampleRedPercent);
    const accuracy = 100 - difference;
    
    // Calculate sample size as percentage of population
    const samplePercentage = (sampleStats.total / populationStats.total) * 100;
    
    let analysis = '<h3>Sampling Analysis</h3>';
    analysis += `<p><strong>Population:</strong> ${formatNumber(populationStats.red)} red (${popRedPercent.toFixed(1)}%), ${formatNumber(populationStats.black)} black (${(100-popRedPercent).toFixed(1)}%)</p>`;
    analysis += `<p><strong>Sample:</strong> ${formatNumber(sampleStats.red)} red (${sampleRedPercent.toFixed(1)}%), ${formatNumber(sampleStats.black)} black (${(100-sampleRedPercent).toFixed(1)}%)</p>`;
    
    if (useCustomSamplingCheckbox.checked) {
        analysis += `<p><strong>Sampling Method:</strong> Custom Python Function</p>`;
    }
    analysis += `<p><strong>Sample Size:</strong> ${formatNumber(sampleStats.total)} (${samplePercentage.toFixed(2)}% of population)</p>`;
    analysis += `<p><strong>Difference:</strong> ${difference.toFixed(1)}%</p>`;
    
    if (accuracy >= 95) {
        analysis += `<p class="good">✅ Excellent! Your sample accurately represents the population (${accuracy.toFixed(1)}% accuracy). Random sampling works very well!</p>`;
    } else if (accuracy >= 85) {
        analysis += `<p class="good">✅ Very Good! Your sample is quite accurate (${accuracy.toFixed(1)}% accuracy).</p>`;
    } else if (accuracy >= 70) {
        analysis += `<p class="good">✅ Good! Your sample is reasonably accurate (${accuracy.toFixed(1)}% accuracy). Consider increasing sample size for better accuracy.</p>`;
    } else {
        analysis += `<p class="bad">⚠️ Your sample differs significantly from the population (${accuracy.toFixed(1)}% accuracy). Try taking a larger sample or sampling again!</p>`;
    }
    
    // Add insights about large populations
    if (populationStats.total >= 10000) {
        analysis += `<p><strong>Large Population Insights:</strong></p>`;
        analysis += `<ul>`;
        analysis += `<li>With a population of ${formatNumber(populationStats.total)}, even small samples can be representative if randomly selected.</li>`;
        analysis += `<li>Your sample of ${formatNumber(sampleStats.total)} represents ${samplePercentage.toFixed(3)}% of the population.</li>`;
        if (samplePercentage < 1) {
            analysis += `<li>Notice how a tiny fraction (${samplePercentage.toFixed(3)}%) can accurately represent a huge population!</li>`;
        }
        analysis += `</ul>`;
    }
    
    analysis += '<p><em>💡 Tip: Larger samples and multiple sampling attempts tend to be more accurate. For very large populations, even relatively small samples can be highly representative!</em></p>';
    
    resultsContent.innerHTML = analysis;
}

// ============================================
// FUNCTION: Reset Everything
// ============================================

function resetEverything() {
    population = [];
    sample = [];
    populationContainer.innerHTML = '';
    sampleContainer.innerHTML = '';
    resultsDiv.classList.add('hidden');
    sampleBtn.disabled = true;
    
    // Reset charts
    populationChart.classList.add('hidden');
    sampleChart.classList.add('hidden');
    populationContainer.classList.remove('hidden');
    sampleContainer.classList.remove('hidden');
    populationVisualMode.textContent = '';
    sampleVisualMode.textContent = '';
    
    // Reset collapse state
    populationSection.classList.remove('collapsed');
    
    populationStats = { red: 0, black: 0, total: 0 };
    sampleStats = { red: 0, black: 0, total: 0 };
    
    // Reset Python function state
    pythonFunctionReady = false;
    useCustomSamplingCheckbox.checked = false;
    useCustomSamplingCheckbox.disabled = false;
    
    updateStats();
    updateComparisonChart();
}

// ============================================
// HELPER FUNCTION: Sleep (Delay)
// ============================================

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================
// HELPER FUNCTION: Format Large Numbers
// ============================================

function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

