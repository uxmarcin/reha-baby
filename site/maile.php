<?php
/**
 * Szablony maili Reha-baby (HTML + wersja tekstowa), w stylu strony.
 * Plik dołączany przez kontakt.php – wywołany bezpośrednio nic nie wyświetla.
 */
if (!defined('REHA')) { http_response_code(404); exit; }

function e(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_HTML5, 'UTF-8'); }

/** Wspólna rama maila: tło kremowe, biała karta, logo, stopka z danymi kontaktowymi. */
function mail_rama(string $preheader, string $tresc): string {
    $f = "font-family:'Lexend Deca',Arial,Helvetica,sans-serif;";
    return '<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    . '<meta name="color-scheme" content="light"><title>Reha-baby</title></head>'
    . '<body style="margin:0;padding:0;background:#FBF7F4;">'
    . '<div style="display:none;max-height:0;overflow:hidden;opacity:0;">' . e($preheader) . '</div>'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF7F4;"><tr><td align="center" style="padding:32px 12px;">'
    . '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;">'
    // logo
    . '<tr><td style="padding:0 8px 20px;"><img src="https://reha-baby.com.pl/img/logo.png" width="160" alt="Reha-baby" style="display:block;border:0;width:160px;height:auto;"></td></tr>'
    // karta
    . '<tr><td style="background:#FFFFFF;border-radius:24px;border:1px solid #EFE7E2;overflow:hidden;">'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">'
    . '<tr><td style="height:6px;line-height:6px;font-size:0;background:#FE6161;background-image:linear-gradient(90deg,#FE6161,#F6C35B,#7FA8C0);">&nbsp;</td></tr>'
    . '<tr><td style="padding:36px 36px 32px;' . $f . 'font-size:15px;line-height:1.6;color:#5E5E6B;">' . $tresc . '</td></tr>'
    . '</table></td></tr>'
    // stopka
    . '<tr><td style="padding:24px 8px 0;' . $f . 'font-size:13px;line-height:1.7;color:#8E8E99;">'
    . '<b style="color:#2A2A35;">Reha-baby · mgr Magdalena Mierzejewska</b><br>'
    . 'Fizjoterapia dziecięca · terapia w domu pacjenta<br>'
    . '<a href="tel:+48512021327" style="color:#FE6161;text-decoration:none;">+48 512 021 327</a> · '
    . '<a href="mailto:kontakt@reha-baby.com.pl" style="color:#FE6161;text-decoration:none;">kontakt@reha-baby.com.pl</a><br>'
    . 'ul. Lubelska 27, 35-233 Rzeszów · Pn–Pt 8:00–18:00 · Sob 10:00–14:00'
    . '</td></tr>'
    . '</table></td></tr></table></body></html>';
}

function mail_przycisk(string $href, string $tekst): string {
    return '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 4px;"><tr>'
        . '<td style="border-radius:999px;background:#FE6161;">'
        . '<a href="' . e($href) . '" style="display:inline-block;padding:15px 28px;font-family:Outfit,Arial,Helvetica,sans-serif;font-size:16px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:999px;">' . e($tekst) . ' &rarr;</a>'
        . '</td></tr></table>';
}

function mail_naglowek(string $etykieta, string $tytul): string {
    return '<div style="display:inline-block;padding:6px 14px;border-radius:999px;background:#FFE9E6;color:#FE6161;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;">' . e($etykieta) . '</div>'
        . '<h1 style="margin:16px 0 8px;font-family:Outfit,Arial,Helvetica,sans-serif;font-size:28px;line-height:1.15;color:#2A2A35;font-weight:700;letter-spacing:-.5px;">' . $tytul . '</h1>';
}

/** Powiadomienie dla gabinetu o nowej wiadomości z formularza. */
function mail_powiadomienie(array $d): array {
    $wiersz = function (string $k, string $v): string {
        return '<tr><td style="padding:10px 0;border-bottom:1px solid #EFE7E2;width:130px;color:#8E8E99;font-size:13px;vertical-align:top;">' . e($k) . '</td>'
            . '<td style="padding:10px 0;border-bottom:1px solid #EFE7E2;color:#2A2A35;font-size:15px;font-weight:500;">' . $v . '</td></tr>';
    };
    $imie = trim($d['imie'] . ' ' . $d['nazwisko']);
    $tabela = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;">'
        . $wiersz('Imię i nazwisko', e($imie))
        . $wiersz('E-mail', '<a href="mailto:' . e($d['email']) . '" style="color:#FE6161;text-decoration:none;">' . e($d['email']) . '</a>')
        . ($d['telefon'] !== '' ? $wiersz('Telefon', '<a href="tel:' . e(preg_replace('/[^0-9+]/', '', $d['telefon'])) . '" style="color:#FE6161;text-decoration:none;">' . e($d['telefon']) . '</a>') : '')
        . '</table>';
    $wiad = '<div style="margin-top:20px;padding:18px 20px;border-radius:16px;background:#FBF7F4;color:#2A2A35;font-size:15px;line-height:1.65;">'
        . '<div style="font-size:12px;color:#8E8E99;margin-bottom:6px;">Wiadomość</div>' . nl2br(e($d['wiadomosc'])) . '</div>';
    $odp = 'mailto:' . $d['email'] . '?subject=' . rawurlencode('Re: wiadomość ze strony Reha-baby');
    $html = mail_rama('Nowa wiadomość od: ' . $imie,
        mail_naglowek('Nowa wiadomość ze strony', 'Pisze do Ciebie <span style="color:#FE6161;">' . e($imie) . '</span>')
        . $tabela . $wiad . mail_przycisk($odp, 'Odpowiedz')
        . '<p style="margin:20px 0 0;font-size:12px;color:#8E8E99;">Wysłano z formularza na reha-baby.com.pl · ' . e($d['data']) . ' · zgoda na przetwarzanie danych: tak</p>');
    $txt = "Nowa wiadomość ze strony reha-baby.com.pl\n\n"
        . "Imię i nazwisko: {$imie}\nE-mail: {$d['email']}\n"
        . ($d['telefon'] !== '' ? "Telefon: {$d['telefon']}\n" : '')
        . "\nWiadomość:\n{$d['wiadomosc']}\n\nWysłano: {$d['data']} · zgoda na przetwarzanie danych: tak\n";
    return [$html, $txt];
}

/** Automatyczne potwierdzenie dla rodzica. Celowo bez treści wiadomości (ochrona przed nadużyciami). */
function mail_potwierdzenie(array $d): array {
    $imie = $d['imie'];
    $html = mail_rama('Dziękuję za wiadomość. Odezwę się najszybciej, jak to możliwe.',
        mail_naglowek('Wiadomość dotarła', 'Dziękuję za wiadomość, <span style="color:#FE6161;">' . e($imie) . '</span>!')
        . '<p style="margin:12px 0 0;">Odezwę się najszybciej, jak to możliwe.</p>'
        . '<p style="margin:12px 0 0;">Terapia prowadzona jest mobilnie w domu pacjenta, a koszt wizyty zależy od miejsca zamieszkania. Ustalimy to razem przy rozmowie.</p>'
        . '<div style="margin-top:22px;padding:18px 20px;border-radius:16px;background:#FFF4DA;color:#2A2A35;font-size:15px;">'
        . '<b style="font-family:Outfit,Arial,Helvetica,sans-serif;">Sprawa jest pilna?</b><br>Zadzwoń: <a href="tel:+48512021327" style="color:#FE6161;text-decoration:none;font-weight:600;">+48 512 021 327</a></div>'
        . mail_przycisk('https://reha-baby.com.pl/#o-mnie', 'Poznaj mnie bliżej')
        . '<p style="margin:24px 0 0;color:#2A2A35;">Pozdrawiam serdecznie,<br><b style="font-family:Outfit,Arial,Helvetica,sans-serif;font-size:17px;">Magdalena Mierzejewska</b><br><span style="color:#8E8E99;font-size:13px;">fizjoterapeutka dziecięca, Reha-baby</span></p>');
    $txt = "Dziękuję za wiadomość, {$imie}!\n\n"
        . "Odezwę się najszybciej, jak to możliwe.\n"
        . "Terapia prowadzona jest mobilnie w domu pacjenta, a koszt wizyty zależy od miejsca zamieszkania.\n\n"
        . "Sprawa jest pilna? Zadzwoń: +48 512 021 327\n\n"
        . "Pozdrawiam serdecznie,\nMagdalena Mierzejewska\nfizjoterapeutka dziecięca, Reha-baby\nhttps://reha-baby.com.pl\n";
    return [$html, $txt];
}

/** Wysyłka maila HTML z wersją tekstową (multipart/alternative) przez mail(). */
function wyslij_mail(string $do, string $temat, string $html, string $txt, string $od, string $odNazwa, string $replyTo = ''): bool {
    $granica = 'rb_' . bin2hex(random_bytes(8));
    $naglowki = [
        'From: =?UTF-8?B?' . base64_encode($odNazwa) . '?= <' . $od . '>',
        'Reply-To: ' . ($replyTo !== '' ? $replyTo : $od),
        'MIME-Version: 1.0',
        'Content-Type: multipart/alternative; boundary="' . $granica . '"',
    ];
    $cialo = "--{$granica}\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($txt))
        . "--{$granica}\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($html))
        . "--{$granica}--\r\n";
    $temat = '=?UTF-8?B?' . base64_encode($temat) . '?=';
    return @mail($do, $temat, $cialo, implode("\r\n", $naglowki), '-f' . $od);
}
