<?php
/**
 * Formularz „Napisz do mnie” – wysyła wiadomość na adres gabinetu.
 * Odpowiada JSON-em (fetch) albo przekierowaniem (bez JavaScriptu).
 */
declare(strict_types=1);
date_default_timezone_set('Europe/Warsaw');

const ODBIORCA = 'kontakt@reha-baby.com.pl';
const NADAWCA  = 'formularz@reha-baby.com.pl'; // adres w domenie serwera – lepsza dostarczalność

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

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    odpowiedz(false, 'Nieprawidłowe żądanie.');
}

// Pułapka na boty: to pole jest ukryte dla ludzi
if (!empty($_POST['strona'])) {
    odpowiedz(true);
}

$pole = static function (string $k, int $max): string {
    $v = trim((string)($_POST[$k] ?? ''));
    $v = str_replace(["\r", "\0"], '', $v);
    return mb_substr($v, 0, $max);
};
$imie      = str_replace("\n", ' ', $pole('imie', 80));
$nazwisko  = str_replace("\n", ' ', $pole('nazwisko', 80));
$email     = str_replace("\n", '', $pole('email', 160));
$telefon   = str_replace("\n", ' ', $pole('telefon', 40));
$wiadomosc = $pole('wiadomosc', 4000);
$zgoda     = !empty($_POST['zgoda']);

if ($imie === '' || $wiadomosc === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    odpowiedz(false, 'Uzupełnij imię, poprawny e-mail i wiadomość.');
}
if (!$zgoda) {
    odpowiedz(false, 'Zaznacz zgodę na przetwarzanie danych.');
}

$temat = '=?UTF-8?B?' . base64_encode('Nowa wiadomość ze strony – ' . $imie . ' ' . $nazwisko) . '?=';
$tresc = "Imię i nazwisko: {$imie} {$nazwisko}\n"
       . "E-mail: {$email}\n"
       . ($telefon !== '' ? "Telefon: {$telefon}\n" : '')
       . "\nWiadomość:\n{$wiadomosc}\n\n"
       . "Zgoda na przetwarzanie danych: tak\n"
       . 'Wysłano: ' . date('Y-m-d H:i') . "\n";

$naglowki = [
    'From: Reha-baby – formularz <' . NADAWCA . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
];

$ok = @mail(ODBIORCA, $temat, $tresc, implode("\r\n", $naglowki), '-f' . NADAWCA);
odpowiedz($ok, 'Nie udało się wysłać. Zadzwoń: +48 512 021 327.');
