<?php
// CORS headers
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Thông tin kết nối database
$host = '127.0.0.1';
$db   = 'iot_training';
$user = 'root';// chú ý
$pass = '';// chú ý
$charset = 'utf8mb4';

date_default_timezone_set('Asia/Ho_Chi_Minh');
$current_time = date('Y-m-d H:i:s');

$temperature = isset($_GET['temperature']) ? (float)$_GET['temperature'] : 0.0;
$humidity = isset($_GET['humidity']) ? (float)$_GET['humidity'] : 0.0;

// PDO connection
$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
    
    // Check if node table exists
    $table_name = "iot";// chú ý
    $stmt = $pdo->prepare("SELECT 1 FROM information_schema.tables WHERE table_schema = ? AND table_name = ? LIMIT 1");
    $stmt->execute([$db, $table_name]);
    
    if (!$stmt->fetchColumn()) {
        throw new PDOException("Table $table_name does not exist");
    }

    // Insert data into node table
    $sql = "INSERT INTO `$table_name` (
            temperature,
            humidity,
            update_time
        ) VALUES (?, ?, ?)";
    
    $stmt = $pdo->prepare($sql);
    
    $stmt->execute([
        $temperature,
        $humidity,
        $current_time
    ]);
    
    $response = [
        "status" => "success",
        "message" => "Data inserted successfully",
        "timestamp" => $current_time
    ];

    echo json_encode($response);
    
} catch (PDOException $e) {
    echo json_encode([
        "status" => "error",
        "message" => "Database error: " . $e->getMessage(),
        "sql_error_info" => $e->errorInfo ?? null
    ]);
}
?>
