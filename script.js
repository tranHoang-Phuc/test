// === WebSocket + Dashboard ===
const socket = new WebSocket("ws://172.20.10.9:81");

// State của các thiết bị
let lastDevice1State = null;
let lastDevice2State = null;
let lastDevice3State = null;
let lastDevice4State = null;

// Biến để tránh vòng lặp phản hồi
let ignoreDevice1Update = false;
let ignoreDevice2Update = false;
let ignoreDevice3Update = false;
let ignoreDevice4Update = false;

// Đối tượng lưu trữ biểu đồ
let voltageChart = null;
let currentChart = null;
let labels = [];
let voltageData = [];
let currentData = [];
const maxDataPoints = 30;

// Khởi tạo các chart
function initializeCharts() {
  const voltageCtx = document.getElementById("voltageChart")?.getContext("2d");
  const currentCtx = document.getElementById("currentChart")?.getContext("2d");

  if (voltageCtx && currentCtx) {
    voltageChart = new Chart(voltageCtx, {
      type: "line",
      data: { labels, datasets: [{ label: "Điện áp (V)", data: voltageData, borderColor: "blue", fill: false }] },
      options: { responsive: true, scales: { y: { beginAtZero: true } } }
    });

    currentChart = new Chart(currentCtx, {
      type: "line",
      data: { labels, datasets: [{ label: "Cường độ dòng điện (A)", data: currentData, borderColor: "red", fill: false }] },
      options: { responsive: true, scales: { y: { beginAtZero: true } } }
    });
  }
}

// Cập nhật biểu đồ
function updateCharts(deviceData) {
  if (!voltageChart || !currentChart) return;
  
  const now = new Date();
  const timeLabel = now.toLocaleTimeString("vi-VN");

  if (labels.length >= maxDataPoints) {
    labels.shift();
    voltageData.shift();
    currentData.shift();
  }

  labels.push(timeLabel);
  voltageData.push(deviceData.v);
  currentData.push(deviceData.i);

  voltageChart.update();
  currentChart.update();
}

// Xử lý logic chung khi trang web được tải
document.addEventListener("DOMContentLoaded", () => {
    // Nếu đây là trang biểu đồ, khởi tạo biểu đồ
    if (document.getElementById("voltageChart")) {
        initializeCharts();
        
        const deviceSelect = document.getElementById('device-select');
        let selectedDevice = deviceSelect.value;
        deviceSelect.addEventListener('change', function() {
            selectedDevice = this.value;
            labels.length = 0;
            voltageData.length = 0;
            currentData.length = 0;
            if (voltageChart) voltageChart.update();
            if (currentChart) currentChart.update();
        });
    }

    // Nếu đây là trang lịch sử, load lịch sử
    const logTable = document.getElementById("logTable");
    if (logTable) {
        loadHistory();
    }
});


// Xử lý các sự kiện click
socket.onmessage = async (evt) => {
    try {
        const text = evt.data instanceof Blob ? await evt.data.text() : evt.data;
        const data = JSON.parse(text);

        // Giả sử dữ liệu nhận về có cấu trúc như sau:
        // { "d1": { "p": 12.5, "v": 220, "i": 0.05, "state": 1 }, ... }
        if (document.getElementById("device1-toggle")) {
            // Cập nhật giá trị hiển thị trên trang chủ
            document.querySelector("#device1-info p").innerText = `Số điện: ${data.d1.p} kWh`;
            document.querySelector("#device2-info p").innerText = `Số điện: ${data.d2.p} kWh`;
            document.querySelector("#device3-info p").innerText = `Số điện: ${data.d3.p} kWh`;
            document.querySelector("#device4-info p").innerText = `Số điện: ${data.d4.p} kWh`;
            
            // Cập nhật trạng thái công tắc
            if (!ignoreDevice1Update) document.getElementById("device1-toggle").checked = !!data.d1.state;
            if (!ignoreDevice2Update) document.getElementById("device2-toggle").checked = !!data.d2.state;
            if (!ignoreDevice3Update) document.getElementById("device3-toggle").checked = !!data.d3.state;
            if (!ignoreDevice4Update) document.getElementById("device4-toggle").checked = !!data.d4.state;

            // Xử lý các trường hợp lịch sử bật/tắt
            if (lastDevice1State !== null && lastDevice1State !== !!data.d1.state) {
                updateHistory("Thiết Bị 1", !!data.d1.state);
            }
            if (lastDevice2State !== null && lastDevice2State !== !!data.d2.state) {
                updateHistory("Thiết Bị 2", !!data.d2.state);
            }
            if (lastDevice3State !== null && lastDevice3State !== !!data.d3.state) {
                updateHistory("Thiết Bị 3", !!data.d3.state);
            }
            if (lastDevice4State !== null && lastDevice4State !== !!data.d4.state) {
                updateHistory("Thiết Bị 4", !!data.d4.state);
            }

            lastDevice1State = !!data.d1.state;
            lastDevice2State = !!data.d2.state;
            lastDevice3State = !!data.d3.state;
            lastDevice4State = !!data.d4.state;
        }

        // Cập nhật biểu đồ nếu đang ở trang chart
        if (voltageChart && currentChart) {
            const selectedDevice = document.getElementById('device-select').value;
            if (data[selectedDevice]) {
                updateCharts(data[selectedDevice]);
            }
        }
    } catch (e) {
        console.error("Lỗi xử lý dữ liệu:", e);
    }
};

// Gửi lệnh điều khiển khi người dùng tương tác
window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("device1-toggle")?.addEventListener("change", (e) => {
        ignoreDevice1Update = true;
        socket.send(`{ "cmd": "device1", "state": ${e.target.checked ? 1 : 0} }`);
        setTimeout(() => ignoreDevice1Update = false, 500);
    });
    document.getElementById("device2-toggle")?.addEventListener("change", (e) => {
        ignoreDevice2Update = true;
        socket.send(`{ "cmd": "device2", "state": ${e.target.checked ? 1 : 0} }`);
        setTimeout(() => ignoreDevice2Update = false, 500);
    });
    document.getElementById("device3-toggle")?.addEventListener("change", (e) => {
        ignoreDevice3Update = true;
        socket.send(`{ "cmd": "device3", "state": ${e.target.checked ? 1 : 0} }`);
        setTimeout(() => ignoreDevice3Update = false, 500);
    });
    document.getElementById("device4-toggle")?.addEventListener("change", (e) => {
        ignoreDevice4Update = true;
        socket.send(`{ "cmd": "device4", "state": ${e.target.checked ? 1 : 0} }`);
        setTimeout(() => ignoreDevice4Update = false, 500);
    });
});

// Chức năng quản lý lịch sử
function updateHistory(device, state) {
    const time = new Date().toLocaleString("vi-VN");
    const historyItem = { device, state: state ? "Bật" : "Tắt", time };
    
    // Lưu vào localStorage
    const history = JSON.parse(localStorage.getItem("history") || "[]");
    history.unshift(historyItem); // Thêm vào đầu danh sách
    localStorage.setItem("history", JSON.stringify(history));
    
    // Cập nhật bảng
    const logTable = document.getElementById("logTable");
    if (logTable) {
        const row = logTable.insertRow(0);
        row.insertCell(0).innerText = historyItem.device;
        row.insertCell(1).innerText = historyItem.state;
        row.insertCell(2).innerText = historyItem.time;
    }
}

function loadHistory() {
    const history = JSON.parse(localStorage.getItem("history") || "[]");
    const logTable = document.getElementById("logTable");
    if (logTable) {
        logTable.innerHTML = ""; // Xóa nội dung cũ
        history.forEach(item => {
            const row = logTable.insertRow();
            row.insertCell(0).innerText = item.device;
            row.insertCell(1).innerText = item.state;
            row.insertCell(2).innerText = item.time;
        });
    }
}

function filterHistory() {
    const dateInput = document.getElementById("dateFilter");
    const selectedDate = dateInput.value;
    const history = JSON.parse(localStorage.getItem("history") || "[]");
    const logTable = document.getElementById("logTable");
    if (!logTable) return;

    logTable.innerHTML = "";
    history.forEach(item => {
        const itemDate = new Date(item.time).toISOString().slice(0, 10);
        if (itemDate === selectedDate || !selectedDate) {
            const row = logTable.insertRow();
            row.insertCell(0).innerText = item.device;
            row.insertCell(1).innerText = item.state;
            row.insertCell(2).innerText = item.time;
        }
    });
}

function clearHistory() {
    if (confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử?")) {
        localStorage.removeItem("history");
        document.getElementById("logTable").innerHTML = "";
    }
}