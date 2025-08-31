<?php
$ch = curl_init();

curl_setopt($ch, CURLOPT_URL, "http://127.0.0.1:8000/api/login");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, [
    'email' => 'xyz@gmail.com', // Using valid email
    'password' => 'password123' // Replace with the corresponding password
]);

$response = curl_exec($ch);
curl_close($ch);

echo $response;
?>
