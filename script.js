// Biến toàn cục
let dataChart;
let autoUpdateInterval;
let isAutoUpdateEnabled = true;

// Khởi tạo trang web
document.addEventListener('DOMContentLoaded', function() {
    initializeChart();
    setDefaultDates();
    loadData();
    setupEventListeners();
    startAutoUpdate();
});

// Thiết lập ngày mặc định (hôm nay)
function setDefaultDates() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('start-date').value = today;
    document.getElementById('end-date').value = today;
}

// Thiết lập các sự kiện
function setupEventListeners() {
    document.getElementById('filter-btn').addEventListener('click', loadData);
    document.getElementById('auto-update-toggle').addEventListener('click', toggleAutoUpdate);
}

// Bật/tắt chế độ tự động cập nhật
function toggleAutoUpdate() {
    isAutoUpdateEnabled = !isAutoUpdateEnabled;
    const button = document.getElementById('auto-update-toggle');
    
    if (isAutoUpdateEnabled) {
        button.textContent = 'Tự động cập nhật: BẬT';
        button.style.backgroundColor = '#27ae60';
        startAutoUpdate();
    } else {
        button.textContent = 'Tự động cập nhật: TẮT';
        button.style.backgroundColor = '#e74c3c';
        stopAutoUpdate();
    }
}

// Bắt đầu tự động cập nhật
function startAutoUpdate() {
    if (autoUpdateInterval) {
        clearInterval(autoUpdateInterval);
    }
    
    if (isAutoUpdateEnabled) {
        autoUpdateInterval = setInterval(loadData, 30000); // Cập nhật mỗi 30 giây
    }
}

// Dừng tự động cập nhật
function stopAutoUpdate() {
    if (autoUpdateInterval) {
        clearInterval(autoUpdateInterval);
        autoUpdateInterval = null;
    }
}

// Khởi tạo biểu đồ
function initializeChart() {
    const ctx = document.getElementById('data-chart').getContext('2d');
    dataChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Nhiệt độ (°C)',
                    data: [],
                    borderColor: 'rgb(231, 76, 60)',
                    backgroundColor: 'rgba(231, 76, 60, 0.2)',
                    tension: 0.1,
                    yAxisID: 'y'
                },
                {
                    label: 'Độ ẩm (%)',
                    data: [],
                    borderColor: 'rgb(52, 152, 219)',
                    backgroundColor: 'rgba(52, 152, 219, 0.2)',
                    tension: 0.1,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Nhiệt độ (°C)'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Độ ẩm (%)'
                    },
                    grid: {
                        drawOnChartArea: false
                    }
                }
            }
        }
    });
}

// Gọi API để lấy dữ liệu
async function loadData() {
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;
    
    if (!startDate || !endDate) {
        alert('Vui lòng chọn khoảng thời gian');
        return;
    }
    
    try {
        const response = await fetch(`http://127.0.0.1/iot_training/php/getData.php?start_time=${startDate}&end_time=${endDate}`);
        const data = await response.json();
        
        if (data.status === 'success') {
            updateUI(data);
        } else {
            throw new Error('Không thể lấy dữ liệu');
        }
    } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
        alert('Có lỗi xảy ra khi tải dữ liệu. Vui lòng thử lại.');
    }
}

// Cập nhật giao diện với dữ liệu mới
function updateUI(data) {
    updateCurrentData(data);
    updateChart(data);
    updateTable(data);
}

// Cập nhật dữ liệu hiện tại
function updateCurrentData(data) {
    if (data.data && data.data.length > 0) {
        const latestData = data.data[data.data.length - 1];
        document.getElementById('current-temp').textContent = latestData.temperature;
        document.getElementById('current-humid').textContent = latestData.humidity;
        document.getElementById('update-time').textContent = formatDateTime(latestData.update_time);
    }
}

// Cập nhật biểu đồ
function updateChart(data) {
    const labels = [];
    const tempData = [];
    const humidData = [];
    
    data.data.forEach(item => {
        labels.push(formatTime(item.update_time));
        tempData.push(item.temperature);
        humidData.push(item.humidity);
    });
    
    dataChart.data.labels = labels;
    dataChart.data.datasets[0].data = tempData;
    dataChart.data.datasets[1].data = humidData;
    dataChart.update();
}

// Cập nhật bảng dữ liệu
function updateTable(data) {
    const tableBody = document.querySelector('#data-table tbody');
    tableBody.innerHTML = '';
    
    data.data.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDateTime(item.update_time)}</td>
            <td>${item.temperature}</td>
            <td>${item.humidity}</td>
        `;
        tableBody.appendChild(row);
    });
}

// Định dạng thời gian (giờ:phút)
function formatTime(dateTimeStr) {
    const date = new Date(dateTimeStr);
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

// Định dạng ngày giờ đầy đủ
function formatDateTime(dateTimeStr) {
    const date = new Date(dateTimeStr);
    return date.toLocaleString('vi-VN');
}
