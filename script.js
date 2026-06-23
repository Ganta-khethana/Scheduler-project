// ================= STORE PROCESSES =================
let processes = [];

// ================= ADD PROCESS =================
function addProcess() {
    let pid = document.getElementById("pid").value;
    let arrival = parseInt(document.getElementById("arrival").value);
    let burst = parseInt(document.getElementById("burst").value);

    if (!pid || isNaN(arrival) || isNaN(burst)) {
        alert("Please enter valid values");
        return;
    }

    processes.push({ pid, arrival, burst });

    displayTable();

    // Clear input
    document.getElementById("pid").value = "";
    document.getElementById("arrival").value = "";
    document.getElementById("burst").value = "";
}

// ================= DISPLAY TABLE =================
function displayTable() {
    let table = document.getElementById("processTable");
    table.innerHTML = "";

    processes.forEach(p => {
        table.innerHTML += `
        <tr>
            <td>${p.pid}</td>
            <td>${p.arrival}</td>
            <td>${p.burst}</td>
        </tr>`;
    });
}

// ================= FCFS =================
function runFCFS() {
    let sorted = [...processes].sort((a, b) => a.arrival - b.arrival);

    let time = 0;
    let ganttHTML = "";
    let totalWT = 0, totalTAT = 0;

    let resultsHTML = "<table border='1'><tr><th>PID</th><th>Waiting</th><th>Turnaround</th></tr>";

    sorted.forEach(p => {
        let start = Math.max(time, p.arrival);
        let end = start + p.burst;

        let wt = start - p.arrival;
        let tat = wt + p.burst;

        totalWT += wt;
        totalTAT += tat;

        ganttHTML += `<div class="box">${p.pid}</div>`;

        resultsHTML += `<tr>
            <td>${p.pid}</td>
            <td>${wt}</td>
            <td>${tat}</td>
        </tr>`;

        time = end;
    });

    resultsHTML += "</table>";

    document.getElementById("gantt").innerHTML = ganttHTML;
    document.getElementById("results").innerHTML = resultsHTML;
}

// ================= SJF =================
function runSJF() {
    let time = 0;
    let ganttHTML = "";
    let processesCopy = [...processes];

    let resultsHTML = "<table border='1'><tr><th>PID</th><th>Waiting</th><th>Turnaround</th></tr>";

    while (processesCopy.length > 0) {
        let available = processesCopy.filter(p => p.arrival <= time);

        if (available.length === 0) {
            time++;
            continue;
        }

        available.sort((a, b) => a.burst - b.burst);
        let p = available[0];

        let wt = time - p.arrival;
        let tat = wt + p.burst;

        ganttHTML += `<div class="box">${p.pid}</div>`;

        resultsHTML += `<tr>
            <td>${p.pid}</td>
            <td>${wt}</td>
            <td>${tat}</td>
        </tr>`;

        time += p.burst;

        processesCopy = processesCopy.filter(proc => proc !== p);
    }

    resultsHTML += "</table>";

    document.getElementById("gantt").innerHTML = ganttHTML;
    document.getElementById("results").innerHTML = resultsHTML;
}

// ================= ROUND ROBIN =================
function runRR() {
    let quantum = 2;
    let queue = [...processes];
    let time = 0;
    let ganttHTML = "";

    let remaining = {};
    let arrival = {};

    queue.forEach(p => {
        remaining[p.pid] = p.burst;
        arrival[p.pid] = p.arrival;
    });

    let results = {};

    while (queue.length > 0) {
        let p = queue.shift();

        if (remaining[p.pid] > 0) {
            ganttHTML += `<div class="box">${p.pid}</div>`;

            let exec = Math.min(quantum, remaining[p.pid]);
            remaining[p.pid] -= exec;
            time += exec;

            if (remaining[p.pid] > 0) {
                queue.push(p);
            } else {
                let tat = time - arrival[p.pid];
                let wt = tat - p.burst;

                results[p.pid] = { wt, tat };
            }
        }
    }

    let resultsHTML = "<table border='1'><tr><th>PID</th><th>Waiting</th><th>Turnaround</th></tr>";

    for (let pid in results) {
        resultsHTML += `<tr>
            <td>${pid}</td>
            <td>${results[pid].wt}</td>
            <td>${results[pid].tat}</td>
        </tr>`;
    }

    resultsHTML += "</table>";

    document.getElementById("gantt").innerHTML = ganttHTML;
    document.getElementById("results").innerHTML = resultsHTML;
}

// ================= CALCULATIONS =================
function calculateFCFS() {
    let sorted = [...processes].sort((a, b) => a.arrival - b.arrival);
    let time = 0, totalWT = 0, totalTAT = 0;

    sorted.forEach(p => {
        let start = Math.max(time, p.arrival);
        let wt = start - p.arrival;
        let tat = wt + p.burst;

        totalWT += wt;
        totalTAT += tat;

        time = start + p.burst;
    });

    return {
        avgWT: (totalWT / processes.length).toFixed(2),
        avgTAT: (totalTAT / processes.length).toFixed(2)
    };
}

function calculateSJF() {
    let time = 0, totalWT = 0, totalTAT = 0;
    let processesCopy = [...processes];

    while (processesCopy.length > 0) {
        let available = processesCopy.filter(p => p.arrival <= time);

        if (available.length === 0) {
            time++;
            continue;
        }

        available.sort((a, b) => a.burst - b.burst);
        let p = available[0];

        let wt = time - p.arrival;
        let tat = wt + p.burst;

        totalWT += wt;
        totalTAT += tat;

        time += p.burst;

        processesCopy = processesCopy.filter(proc => proc !== p);
    }

    return {
        avgWT: (totalWT / processes.length).toFixed(2),
        avgTAT: (totalTAT / processes.length).toFixed(2)
    };
}

function calculateRR() {
    let quantum = 2;
    let queue = [...processes];
    let time = 0;
    let totalWT = 0, totalTAT = 0;

    let remaining = {};
    let arrival = {};

    queue.forEach(p => {
        remaining[p.pid] = p.burst;
        arrival[p.pid] = p.arrival;
    });

    while (queue.length > 0) {
        let p = queue.shift();

        if (remaining[p.pid] > 0) {
            let exec = Math.min(quantum, remaining[p.pid]);
            remaining[p.pid] -= exec;
            time += exec;

            if (remaining[p.pid] > 0) {
                queue.push(p);
            } else {
                let tat = time - arrival[p.pid];
                let wt = tat - p.burst;

                totalWT += wt;
                totalTAT += tat;
            }
        }
    }

    return {
        avgWT: (totalWT / processes.length).toFixed(2),
        avgTAT: (totalTAT / processes.length).toFixed(2)
    };
}

// ================= COMPARE ALL =================
function compareAll() {
    let fcfs = calculateFCFS();
    let sjf = calculateSJF();
    let rr = calculateRR();

    let html = `
    <h3>Comparison</h3>
    <table border="1">
        <tr>
            <th>Algorithm</th>
            <th>Avg Waiting Time</th>
            <th>Avg Turnaround Time</th>
        </tr>
        <tr>
            <td>FCFS</td>
            <td>${fcfs.avgWT}</td>
            <td>${fcfs.avgTAT}</td>
        </tr>
        <tr>
            <td>SJF</td>
            <td>${sjf.avgWT}</td>
            <td>${sjf.avgTAT}</td>
        </tr>
        <tr>
            <td>Round Robin</td>
            <td>${rr.avgWT}</td>
            <td>${rr.avgTAT}</td>
        </tr>
    </table>
    `;

    document.getElementById("results").innerHTML = html;

    drawChart(fcfs, sjf, rr);
}

// ================= DRAW CHART =================
function drawChart(fcfs, sjf, rr) {
    const ctx = document.getElementById('chart');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['FCFS', 'SJF', 'RR'],
            datasets: [
                {
                    label: 'Avg Waiting Time',
                    data: [fcfs.avgWT, sjf.avgWT, rr.avgWT]
                },
                {
                    label: 'Avg Turnaround Time',
                    data: [fcfs.avgTAT, sjf.avgTAT, rr.avgTAT]
                }
            ]
        }
    });
}