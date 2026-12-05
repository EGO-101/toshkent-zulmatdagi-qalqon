# Toshkent: Zulmatdagi Qalqon - o'yinga avtomatik ulanish
# Lokal tarmoqdagi serverni o'zi topadi (topolmasa manzilni so'raydi),
# chaqiruv belgisi va rolni so'raydi,
# keyin brauzerni shu rol bilan to'g'ridan-to'g'ri o'yin ichida ochadi.
#
# Ishlatish:
#   ULANISH.bat ni ikki marta bosing
#   yoki: powershell -ExecutionPolicy Bypass -File ULANISH.ps1 -Server https://192.168.1.10:2568 -Rol 2 -Ism "Alfa-1"
#   Jamoadosh yuborgan havolani ham berish mumkin: -Server "https://...onrender.com/?r=abc12"

param(
    [string]$Server,
    [string]$Xona,
    [string]$Ism,
    [string]$Rol
)

$ErrorActionPreference = "Stop"
$cfgPath = Join-Path $PSScriptRoot "ulanish_sozlama.json"

$roles = [ordered]@{
    "1" = @{ Id = "R0_CHIEF";      Nomi = "R0 - IIBB boshlig'i" }
    "2" = @{ Id = "R1_PUBSAFE";    Nomi = "R1 - JXX" }
    "3" = @{ Id = "R2_YHXB";       Nomi = "R2 - YHXB" }
    "4" = @{ Id = "R3_INFO112";    Nomi = "R3 - 102/112" }
    "5" = @{ Id = "R4_LOGISTICS";  Nomi = "R4 - MTT" }
    "6" = @{ Id = "R5_INSTRUCTOR"; Nomi = "R5 - O'qituvchi" }
}

# Oldingi safar kiritilganlarni eslab qolamiz
$cfg = @{ Server = ""; Xona = ""; Ism = ""; Rol = "" }
if (Test-Path $cfgPath) {
    try {
        $saved = Get-Content $cfgPath -Raw | ConvertFrom-Json
        foreach ($k in @("Server", "Xona", "Ism", "Rol")) { if ($saved.$k) { $cfg[$k] = [string]$saved.$k } }
    } catch { }
}

function Ask([string]$prompt, [string]$default) {
    $hint = if ($default) { " [$default]" } else { "" }
    $v = Read-Host "$prompt$hint"
    if ([string]::IsNullOrWhiteSpace($v)) { return $default } else { return $v.Trim() }
}

Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "  TOSHKENT: ZULMATDAGI QALQON - O'YINGA ULANISH" -ForegroundColor Cyan
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host ""

# Lokal tarmoqdagi o'yin serverini qidiradi: har bir tarmoq kartasining /24 diapazonida
# 2567-portni bir vaqtda tekshiradi, javob berganini /api/health orqali tasdiqlaydi.
function Find-GameServers([int]$port = 2567) {
    $virtual = 'virtual|vbox|vmware|vethernet|hyper-v|wsl|docker|vpn|tap|tun|tailscale|zerotier'
    $myIps = @()
    foreach ($nic in [Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces()) {
        if ($nic.OperationalStatus -ne 'Up' -or $nic.NetworkInterfaceType -eq 'Loopback') { continue }
        if ("$($nic.Name) $($nic.Description)" -match $virtual) { continue }
        foreach ($a in $nic.GetIPProperties().UnicastAddresses) {
            $ip = $a.Address.ToString()
            if ($a.Address.AddressFamily -eq 'InterNetwork' -and -not $ip.StartsWith('169.254.')) { $myIps += $ip }
        }
    }
    $targets = New-Object System.Collections.Generic.List[string]
    $targets.Add('127.0.0.1')
    foreach ($ip in $myIps) {
        $prefix = $ip.Substring(0, $ip.LastIndexOf('.') + 1)
        for ($i = 1; $i -le 254; $i++) { $t = "$prefix$i"; if (-not $targets.Contains($t)) { $targets.Add($t) } }
    }

    # Hammasiga birdaniga ulanib ko'ramiz, 1.5 soniya kutamiz
    $pending = foreach ($t in $targets) {
        $c = New-Object Net.Sockets.TcpClient
        @{ Ip = $t; Client = $c; Task = $c.ConnectAsync($t, $port) }
    }
    try { $null = [Threading.Tasks.Task]::WaitAll([Threading.Tasks.Task[]]@($pending | ForEach-Object { $_.Task }), 1500) } catch { }
    $open = @()
    foreach ($p in $pending) {
        if ($p.Task.Status -eq 'RanToCompletion' -and $p.Client.Connected) { $open += $p.Ip }
        $p.Client.Close()
    }

    $found = @()
    foreach ($ip in $open) {
        try {
            $h = Invoke-RestMethod "http://${ip}:$port/api/health" -TimeoutSec 3
            if ($h.mode -ne 'PURE_IIBB_B_MODEL') { continue }
            # O'z kompyuterimizdagi server: boshqalar ko'radigan manzilni ko'rsatamiz
            $shown = if ($ip -eq '127.0.0.1' -and $myIps.Count) { $myIps[0] } else { $ip }
            $url = "https://${shown}:$($h.httpsPort)"
            if ($found -notcontains $url) { $found += $url }
        } catch { }
    }
    return $found
}

# 1. Server manzili: avval lokal tarmoqdan o'zimiz qidiramiz
if (-not $Server) {
    Write-Host "Lokal tarmoqda o'yin serveri qidirilmoqda..." -ForegroundColor Yellow
    $found = @(Find-GameServers)
    if ($found.Count -eq 1) {
        $Server = $found[0]
        Write-Host "Server topildi: $Server" -ForegroundColor Green
    } elseif ($found.Count -gt 1) {
        Write-Host "Bir nechta server topildi:" -ForegroundColor Green
        for ($i = 0; $i -lt $found.Count; $i++) { Write-Host "  $($i + 1)) $($found[$i])" }
        $n = Ask "Qaysi biri" "1"
        if ($n -match '^\d+$' -and [int]$n -ge 1 -and [int]$n -le $found.Count) { $Server = $found[[int]$n - 1] }
        else { $Server = $n }
    } else {
        Write-Host "Lokal tarmoqda server topilmadi." -ForegroundColor Red
    }
}
if (-not $Server) {
    Write-Host ""
    Write-Host "Server manzilini yoki jamoadosh yuborgan havolani kiriting."
    Write-Host "  Lokal tarmoq:  192.168.1.10   (yoki https://192.168.1.10:2568)"
    Write-Host "  Internet:      https://zulmatdagi-qalqon-sjaq.onrender.com/?r=abc12"
    $Server = Ask "Server" $cfg.Server
}
if (-not $Server) { Write-Host "Server manzili kiritilmadi." -ForegroundColor Red; exit 1 }

$Server = $Server.Trim()
# Faqat IP yoki nom berilsa: lokal tarmoq HTTPS porti (ratsiya mikrofoni uchun)
if ($Server -notmatch '^[a-z]+://') {
    if ($Server -match ':\d+$') { $Server = "https://$Server" } else { $Server = "https://${Server}:2568" }
}
$uri = [Uri]$Server
$base = "$($uri.Scheme)://$($uri.Authority)$($uri.AbsolutePath)"
if (-not $base.EndsWith("/")) { $base += "/" }

# Havolada xona kodi (?r=...) bo'lsa, shuni olamiz
if (-not $Xona -and $uri.Query -match '[?&]r=([a-z0-9]{5})') { $Xona = $Matches[1] }

$online = $uri.Host -notmatch '^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)'
if (-not $Xona -and $online) {
    Write-Host ""
    Write-Host "Internet serverida har jamoaning 5 belgili xona kodi bor (havoladagi ?r=... qismi)."
    $Xona = Ask "Xona kodi" $cfg.Xona
}
if ($Xona) {
    $Xona = $Xona.Trim().ToLower()
    if ($Xona -notmatch '^[a-z0-9]{5}$') { Write-Host "Xona kodi 5 ta harf/raqamdan iborat bo'lishi kerak." -ForegroundColor Red; exit 1 }
}

# 2. Chaqiruv belgisi
if (-not $Ism) {
    Write-Host ""
    $Ism = Ask "Chaqiruv belgingiz (masalan, Alfa-1)" $cfg.Ism
}

# 3. Rol
if (-not $Rol) {
    Write-Host ""
    Write-Host "Rolni tanlang:"
    foreach ($k in $roles.Keys) { Write-Host "  $k) $($roles[$k].Nomi)" }
    $Rol = Ask "Rol raqami" $cfg.Rol
}
$roleId = $null
if ($roles.Contains($Rol)) { $roleId = $roles[$Rol].Id }
else { foreach ($r in $roles.Values) { if ($r.Id -eq $Rol.ToUpper()) { $roleId = $r.Id } } }
if (-not $roleId) { Write-Host "Noto'g'ri rol: $Rol" -ForegroundColor Red; exit 1 }

# Keyingi safar uchun saqlaymiz
@{ Server = $Server; Xona = $Xona; Ism = $Ism; Rol = $Rol } | ConvertTo-Json | Set-Content $cfgPath -Encoding UTF8

# 4. Havola: o'yin ?role=...&callsign=...&r=... bo'lsa rolni o'zi tanlab ulanadi
$q = "role=$roleId"
if ($Ism) { $q += "&callsign=" + [Uri]::EscapeDataString($Ism) }
if ($Xona) { $q += "&r=$Xona" }
$url = "$base`?$q"

# Server javob beryaptimi - tekshiramiz. Lokal serverni oddiy HTTP porti (2567) orqali
# tekshiramiz: o'z-o'zidan imzolangan sertifikat bilan PowerShell 5.1 xato beradi.
$healthUrl = if ($online) { "${base}api/health" } else { "http://$($uri.Host):2567/api/health" }
Write-Host ""
Write-Host "Server tekshirilmoqda: $base" -ForegroundColor Yellow
try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $null = Invoke-WebRequest $healthUrl -TimeoutSec 60 -UseBasicParsing
    Write-Host "Server ishlayapti." -ForegroundColor Green
} catch {
    Write-Host "Ogohlantirish: server javob bermadi ($($_.Exception.Message))." -ForegroundColor Red
    Write-Host "Server yoqilganini va bir tarmoqda ekaningizni tekshiring. Baribir brauzer ochiladi."
}

Write-Host ""
Write-Host "Brauzer ochilmoqda: $url" -ForegroundColor Green
if ($uri.Scheme -eq "https" -and -not $online) {
    Write-Host "Brauzer 'Xavfsiz emas' desa: 'Qo'shimcha' -> 'Davom etish' ni bosing (lokal sertifikat)."
}
Start-Process $url
Start-Sleep -Seconds 2
