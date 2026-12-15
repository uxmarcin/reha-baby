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

Workflow `.github/workflows/deploy-ftp.yml` wgrywa zawartość `site/` na serwer.
Na razie uruchamia się tylko ręcznie: zakładka **Actions → Wdrożenie na FTP → Run workflow**.

Dane dostępu wpisz w **Settings → Secrets and variables → Actions → New repository secret**:

| Sekret | Przykład |
| --- | --- |
| `FTP_HOST` | `ftp.reha-baby.com.pl` |
| `FTP_USER` | login FTP |
| `FTP_PASSWORD` | hasło FTP |
| `FTP_DIR` | folder strony na serwerze, np. `/public_html/` (musi kończyć się `/`) |

Pierwsze wdrożenie najlepiej zrobić do folderu testowego (np. `/public_html/nowa/`), sprawdzić stronę i dopiero potem przełączyć `FTP_DIR` na główny folder.
