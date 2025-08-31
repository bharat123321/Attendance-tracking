<?php
$db = __DIR__ . '/../database/database.sqlite';
if (!file_exists($db)) {
    echo "database file not found: $db\n";
    exit(1);
}
try {
    $pdo = new PDO('sqlite:' . $db);
    $stmt = $pdo->query("PRAGMA table_info('users');");
    $cols = $stmt->fetchAll(PDO::FETCH_ASSOC);
    if (!$cols) {
        echo "No columns or table 'users' not found.\n";
        exit(1);
    }
    echo "users table columns:\n";
    foreach ($cols as $c) {
        echo $c['name'] . "\n";
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    exit(1);
}
