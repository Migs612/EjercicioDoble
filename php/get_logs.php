<?php
/**
 * Backend API - Logs de Intrusión
 * Devuelve un JSON con datos simulados de ciberseguridad.
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$logs = [
    [
        "id"          => 1,
        "agente"      => "Firewall Perimetral v4.2",
        "nivel_riesgo"=> "CRÍTICO",
        "ip"          => "192.168.1.105",
        "timestamp"   => "2026-03-04 02:14:33",
        "tipo"        => "Brute Force SSH",
        "paquetes"    => 84210
    ],
    [
        "id"          => 2,
        "agente"      => "IDS Snort Node-7",
        "nivel_riesgo"=> "ALTO",
        "ip"          => "10.0.0.87",
        "timestamp"   => "2026-03-04 03:27:11",
        "tipo"        => "SQL Injection",
        "paquetes"    => 3420
    ],
    [
        "id"          => 3,
        "agente"      => "WAF CloudShield",
        "nivel_riesgo"=> "MEDIO",
        "ip"          => "172.16.254.3",
        "timestamp"   => "2026-03-04 04:05:58",
        "tipo"        => "XSS Reflejado",
        "paquetes"    => 1250
    ],
    [
        "id"          => 4,
        "agente"      => "SIEM Correlator",
        "nivel_riesgo"=> "CRÍTICO",
        "ip"          => "45.33.32.156",
        "timestamp"   => "2026-03-04 04:45:02",
        "tipo"        => "Ransomware C2 Callback",
        "paquetes"    => 157800
    ],
    [
        "id"          => 5,
        "agente"      => "Honeypot Sector-9",
        "nivel_riesgo"=> "ALTO",
        "ip"          => "203.0.113.42",
        "timestamp"   => "2026-03-04 05:12:47",
        "tipo"        => "Port Scanning (Nmap)",
        "paquetes"    => 65535
    ],
    [
        "id"          => 6,
        "agente"      => "EDR Endpoint Alpha",
        "nivel_riesgo"=> "BAJO",
        "ip"          => "192.168.0.22",
        "timestamp"   => "2026-03-04 06:33:19",
        "tipo"        => "Acceso No Autorizado",
        "paquetes"    => 540
    ],
    [
        "id"          => 7,
        "agente"      => "DNS Sinkhole",
        "nivel_riesgo"=> "CRÍTICO",
        "ip"          => "198.51.100.14",
        "timestamp"   => "2026-03-04 07:01:05",
        "tipo"        => "DNS Tunneling",
        "paquetes"    => 92100
    ],
    [
        "id"          => 8,
        "agente"      => "Firewall Perimetral v4.2",
        "nivel_riesgo"=> "MEDIO",
        "ip"          => "10.10.10.55",
        "timestamp"   => "2026-03-04 07:48:30",
        "tipo"        => "DDoS SYN Flood",
        "paquetes"    => 340000
    ],
    [
        "id"          => 9,
        "agente"      => "IDS Snort Node-3",
        "nivel_riesgo"=> "ALTO",
        "ip"          => "78.47.120.98",
        "timestamp"   => "2026-03-04 08:22:14",
        "tipo"        => "Reverse Shell Detected",
        "paquetes"    => 7800
    ],
    [
        "id"          => 10,
        "agente"      => "SIEM Correlator",
        "nivel_riesgo"=> "CRÍTICO",
        "ip"          => "185.220.101.33",
        "timestamp"   => "2026-03-04 09:10:55",
        "tipo"        => "Data Exfiltration (TOR)",
        "paquetes"    => 450300
    ],
    [
        "id"          => 11,
        "agente"      => "WAF CloudShield",
        "nivel_riesgo"=> "BAJO",
        "ip"          => "192.168.2.100",
        "timestamp"   => "2026-03-04 09:55:41",
        "tipo"        => "Directory Traversal",
        "paquetes"    => 320
    ],
    [
        "id"          => 12,
        "agente"      => "Honeypot Sector-9",
        "nivel_riesgo"=> "ALTO",
        "ip"          => "91.189.94.40",
        "timestamp"   => "2026-03-04 10:30:08",
        "tipo"        => "Zero-Day Exploit Attempt",
        "paquetes"    => 28900
    ]
];

// Simular latencia de red (300-800ms)
usleep(rand(300000, 800000));

echo json_encode([
    "status"    => "success",
    "total"     => count($logs),
    "generated" => date('Y-m-d H:i:s'),
    "logs"      => $logs
], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
