<?php
/**
 * Formularz „Napisz do mnie”.
 * 1) Wysyła do gabinetu mail HTML w stylu strony (+ potwierdzenie dla rodzica).
 * 2) Jeśli wysyłka się nie uda – przekazuje wiadomość do starego skryptu
 *    mail/php/form-process.php, który dotąd obsługiwał formularz (maile dochodzą jak wcześniej).
 * Odpowiada JSON-em (fetch) albo przekierowaniem (bez JavaScriptu).
 */
declare(strict_types=1);
date_default_timezone_set('Europe/Warsaw');
define('REHA', true);
require __DIR__ . '/maile.php';

// --- Ustawienia ---------------------------------------------------------
const ODBIORCA       = 'kontakt@reha-baby.com.pl';   // ten sam adres co w starym formularzu
const NADAWCA        = 'kontakt@reha-baby.com.pl';   // adres w domenie (SPF) – nadawca maili
const NADAWCA_NAZWA  = 'Reha-baby';
const POTWIERDZENIE  = true;                          // automatyczna odpowiedź do rodzica
const STARY_SKRYPT   = '/mail/php/form-process.php';  // awaryjna ścieżka (stary formularz)
const LIMIT_NA_GODZ  = 5;                             // wiadomości z jednego IP na godzinę
// -----------------------------------------------------------------------

$json = isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false;

function odpowiedz(bool $ok, string $blad = ''): void {
    global $json;
    if ($json) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $blad], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: ./?' . ($ok ? 'wyslano=1' : 'blad=1') . '#kontakt', true, 303);
    }
    exit;
}

/** Przekazuje wiadomość do starego mail/php/form-process.php (pola fname, lname, email, message). */
function przekaz_do_starego_skryptu(array $d): bool {
    $host = $_SERVER['HTTP_HOST'] ?? 'reha-baby.com.pl';
    $url = 'https://' . $host . STARY_SKRYPT;
    $tresc = $d['wiadomosc'] . ($d['telefon'] !== '' ? "\n\nTelefon: " . $d['telefon'] : '');
    $dane = http_build_query(['fname' => $d['imie'], 'lname' => $d['nazwisko'], 'email' => $d['email'], 'message' => $tresc]);
    $ctx = stream_context_create(['http' => [
        'method' => 'POST', 'timeout' => 10, 'ignore_errors' => true,
        'header' => "Content-Type: application/x-www-form-urlencoded\r\nX-Requested-With: XMLHttpRequest\r\n",
        'content' => $dane,
    ]]);
    $odp = @file_get_contents($url, false, $ctx);
    return is_string($odp) && trim($odp) === 'success';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    odpowiedz(false, 'Nieprawidłowe żądanie.');
}

// Pułapka na boty (pole niewidoczne dla ludzi)
if (!empty($_POST['strona'])) {
    odpowiedz(true);
}

// Prosty limit wysyłek z jednego IP
$ipKlucz = sys_get_temp_dir() . '/rb_form_' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'reha');
$teraz = time();
$historia = [];
if (is_file($ipKlucz)) {
    foreach (explode(',', (string)@file_get_contents($ipKlucz)) as $t) {
        if ((int)$t > $teraz - 3600) { $historia[] = (int)$t; }
    }
}
if (count($historia) >= LIMIT_NA_GODZ) {
    odpowiedz(false, 'Wysłano już kilka wiadomości. Zadzwoń: +48 512 021 327.');
}

$pole = static function (string $k, int $max): string {
    $v = trim((string)($_POST[$k] ?? ''));
    $v = str_replace(["\r", "\0"], '', $v);
    return mb_substr($v, 0, $max);
};
$d = [
    'imie'      => str_replace("\n", ' ', $pole('imie', 60)),
    'nazwisko'  => str_replace("\n", ' ', $pole('nazwisko', 80)),
    'email'     => str_replace("\n", '', $pole('email', 160)),
    'telefon'   => str_replace("\n", ' ', $pole('telefon', 40)),
    'wiadomosc' => $pole('wiadomosc', 4000),
    'data'      => date('d.m.Y, H:i'),
];

if ($d['imie'] === '' || $d['wiadomosc'] === '' || !filter_var($d['email'], FILTER_VALIDATE_EMAIL)) {
    odpowiedz(false, 'Uzupełnij imię, poprawny e-mail i wiadomość.');
}
if (empty($_POST['zgoda'])) {
    odpowiedz(false, 'Zaznacz zgodę na przetwarzanie danych.');
}

$historia[] = $teraz;
@file_put_contents($ipKlucz, implode(',', $historia), LOCK_EX);

// 1) Mail do gabinetu (HTML w stylu strony)
[$html, $txt] = mail_powiadomienie($d);
$imieNazw = trim($d['imie'] . ' ' . $d['nazwisko']);
$wyslano = wyslij_mail(ODBIORCA, 'Nowa wiadomość ze strony – ' . $imieNazw, $html, $txt, NADAWCA, 'Formularz Reha-baby', $d['email']);

// 2) Awaryjnie: stary skrypt formularza (jak dotychczas)
if (!$wyslano) {
    $wyslano = przekaz_do_starego_skryptu($d);
}

// 3) Potwierdzenie dla rodzica (tylko gdy wiadomość dotarła do gabinetu)
if ($wyslano && POTWIERDZENIE) {
    $imieBezpieczne = trim((string)preg_replace('~https?://\S+|www\.\S+~i', '', $d['imie']));
    [$h2, $t2] = mail_potwierdzenie(['imie' => $imieBezpieczne !== '' ? $imieBezpieczne : 'dzień dobry']);
    wyslij_mail($d['email'], 'Dziękuję za wiadomość – Reha-baby', $h2, $t2, NADAWCA, NADAWCA_NAZWA);
}

odpowiedz($wyslano, 'Nie udało się wysłać. Zadzwoń: +48 512 021 327.');
