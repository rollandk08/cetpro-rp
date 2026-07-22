<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
if(!isset($_SESSION['user'])){http_response_code(401);echo '[]';exit;}
$cfg=require (file_exists(dirname(__DIR__).'/config.php')?dirname(__DIR__).'/config.php':dirname(__DIR__).'/config.example.php');
$pdo=new PDO("mysql:host={$cfg['host']};dbname={$cfg['db']};charset=utf8mb4",$cfg['user'],$cfg['pass'],[PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
echo json_encode($pdo->query('SELECT id,nombre,detalle,especialidad FROM productos WHERE estado=1 ORDER BY nombre,especialidad')->fetchAll(),JSON_UNESCAPED_UNICODE);
