# System Ewidencji Dokumentacji — GitHub Pages + GitHub Actions

Ta wersja nie używa Supabase ani innej zewnętrznej bazy danych. Wspólna struktura jest przechowywana w pliku `struktura.json` w Twoim repozytorium GitHub. Administrator edytuje ją na stronie, a GitHub Actions zapisuje nową wersję do repozytorium.

## 1. Wgraj projekt na GitHub

1. Utwórz nowe repozytorium na GitHubie (najlepiej publiczne, jeśli strona ma być publiczna).
2. Wgraj **całą zawartość** tego ZIP-a do głównego katalogu repozytorium. Zachowaj katalog `.github/workflows/` — musi zawierać `update-structure.yml`.
3. W pliku `github-config.js` wpisz:
   - `OWNER` — nazwę Twojego konta/organizacji GitHub,
   - `REPO` — nazwę repozytorium,
   - `BRANCH` — nazwę gałęzi, zwykle `main`.
4. Zapisz zmiany.

## 2. Włącz GitHub Actions i uprawnienia zapisu

1. Otwórz repozytorium → **Settings → Actions → General**.
2. W sekcji **Workflow permissions** wybierz **Read and write permissions** i zapisz.
3. Upewnij się, że Actions nie są wyłączone w repozytorium.

## 3. Utwórz token do uruchamiania zapisu

1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens**.
2. Utwórz token ograniczony do **tego jednego repozytorium**.
3. W **Repository permissions** ustaw **Actions: Read and write**.
4. Utwórz token i skopiuj go. Nie wklejaj go do `github-config.js`, `script.js`, repozytorium ani publicznych wiadomości.

Token jest wymagany przy pierwszym zapisie w danej karcie przeglądarki. Strona pyta o niego okienkiem, trzyma go wyłącznie w pamięci karty i nie zapisuje w localStorage ani w plikach. Po odświeżeniu strony trzeba wkleić go ponownie. Jeśli token wygaśnie lub zostanie cofnięty, utwórz nowy.

## 4. Włącz GitHub Pages

1. Repozytorium → **Settings → Pages**.
2. W **Build and deployment** wybierz **Deploy from a branch**.
3. Wybierz gałąź `main` (lub tę wskazaną w `github-config.js`) i folder `/ (root)`.
4. Zapisz. Po chwili GitHub pokaże adres strony.

## 5. Jak działa zapis

- Każdy użytkownik pobiera aktualny `struktura.json` z repozytorium.
- Administrator loguje się kodem administratora, edytuje wybraną jednostkę i klika **ZAPISZ STRUKTURĘ**.
- Przy pierwszym zapisie w karcie wkleja Fine-grained PAT.
- Strona uruchamia workflow `update-structure.yml`.
- Workflow sprawdza JSON i zapisuje go w repozytorium jako nowy commit.
- Po zakończeniu workflow i odświeżeniu strony nowa struktura jest wspólna dla wszystkich.

W razie potrzeby sprawdź postęp w repozytorium → **Actions** → **Zapis struktury organizacyjnej**.

## Ważne ograniczenia bezpieczeństwa

- Kod dostępu wpisany w JavaScript (w tym `krissadmin`) **nie jest prawdziwym zabezpieczeniem** — każdy odwiedzający może obejrzeć kod strony. Token GitHub jest faktyczną barierą zapisu. Nie traktuj samego ekranu logowania jako ochrony poufnych dokumentów lub danych.
- Token z uprawnieniem Actions należy ograniczyć do jednego repozytorium i nie udostępniać go nikomu. Wklejaj go wyłącznie na własnej stronie, której kod i zależności ufasz.
- Repozytorium publiczne oznacza, że `struktura.json` i dane w nim zapisane będą publiczne. Nie umieszczaj tam prywatnych danych osobowych.
- Po wysłaniu zapisu aktualizacja nie jest natychmiastowa. Poczekaj na zielony status workflow w zakładce Actions, a potem odśwież stronę.
- Funkcja „Propozycja wzoru” nie wysyła danych w tej wersji, ponieważ statyczna strona nie ma bezpiecznego serwera do ich odbioru.

## Zawartość paczki

- `index.html`, `style.css`, `script.js` — strona i logika panelu.
- `github-config.js` — ustawienia repozytorium (bez sekretów).
- `struktura.json` — początkowa, pusta struktura.
- `.github/workflows/update-structure.yml` — workflow zapisujący JSON w repozytorium.
