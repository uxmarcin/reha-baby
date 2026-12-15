# Reha-baby.com.pl

Nowa strona Reha-baby – fizjoterapia dziecięca, mgr Magdalena Mierzejewska, Rzeszów.

- Projekt w Figmie: https://www.figma.com/design/iREriHphhKSQ3IYfJlzVWA/Reha-baby.pl
- Obecna strona: https://reha-baby.com.pl (statyczny HTML na FTP)

## Foldery

| Folder | Co zawiera |
| --- | --- |
| `site/` | Nowa strona. Tylko ten folder trafia na serwer. |
| `obecna-strona/` | Kopia obecnej strony z FTP (archiwum, nie jest wdrażana). |

## Wdrożenie na FTP

Workflow `.github/workflows/deploy-ftp.yml` wgrywa zawartość `site/` na serwer:

- **Testówka** – automatycznie po każdym pushu na `main` (zmiany w `site/`), do folderu z sekretu `FTP_DIR_TEST`.
- **Produkcja** – tylko ręcznie: **Actions → Wdrożenie na FTP → Run workflow → cel: produkcja**, do folderu z sekretu `FTP_DIR`.

Jeśli folder docelowy nie jest ustawiony, workflow niczego nie wgra (zabezpieczenie przed nadpisaniem obecnej strony).

Sekrety: **Settings → Secrets and variables → Actions → New repository secret**

| Sekret | Przykład |
| --- | --- |
| `FTP_HOST` | `ftp.reha-baby.com.pl` |
| `FTP_USER` | login FTP |
| `FTP_PASSWORD` | hasło FTP |
| `FTP_DIR_TEST` | folder testówki, np. `/public_html/nowa/` |
| `FTP_DIR` | folder strony, np. `/public_html/` (dopiero przy starcie) |

## Zdjęcia i logo

Na razie strona bierze zdjęcia z obecnego serwera (`https://reha-baby.com.pl/img/...`).
Przed startem warto skopiować folder `img/` z FTP do `site/img/` i zmienić adresy na lokalne.
Logo ma białe tło w pliku – na stronie jest ono „wtopione” w tło (`mix-blend-mode: multiply`).
Docelowo przyda się logo w wersji wektorowej (SVG) lub PNG bez tła w większej rozdzielczości.

## Formularz

`site/kontakt.php` wysyła wiadomość funkcją `mail()` na `kontakt@reha-baby.com.pl` (nadawca `formularz@reha-baby.com.pl`). Wymaga PHP na serwerze.
