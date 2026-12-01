# Rare Air classroom setup

The public [Rare Air game](https://wpr-creator.github.io/ocs-elem/rare-air/) uses generated call signs and four selectable animal astronauts. It runs without sign-in, saves, or connections to the classroom deployment. GitHub Pages serves the `dist` folder. The Apps Script classroom source is outside that folder and contains no classroom records.

## Prepare a fictional trial

1. In the [OCS Elementary repository](https://github.com/wpr-creator/ocs-elem), use the current `main` checkout and run `node classroom/rare-air/pack.cjs ../rare-air-apps-script`. Choose a new output directory each time. Run `node --test tests/*.test.cjs` to check the game rules and mocked classroom backend.
2. Have the authorized school owner, preferably the classroom teacher, create a school Google Sheet with **General access: Restricted** in the existing approved restricted school-administration location. Confirm inherited permissions and have the teacher open the Sheet from their own account. Students need access only to the web app. If the teacher is the owner, they already have Sheet access.
3. From the Sheet, open **Extensions → Apps Script**. Paste the generated `Code.gs` and add a script named `RareAirRules` and HTML files named `Index` and `Teacher`, using the generated files. In Project Settings, show `appsscript.json` and replace its contents with the packaged manifest. In Script Properties set `SPREADSHEET_ID` from the Sheet URL, `CLASSROOM_MODE` to `test`, `TEST_EMAIL` to the school email of one authorized staff tester, and `TEACHER_EMAILS` to the comma-separated primary school sign-in addresses of the authorized teachers. Run `initializeRareAir_` from the editor as the owner and complete Google's consent. It creates the `Roster` and `Flights` tabs and the signing secret. Leave the generated secret in Script Properties.
4. In `Roster`, add only the staff test account and the fictional display name `Jordan Example`. Deploy a **Web app**, executing as the deploying school owner (**Me**), with access limited to **Anyone within the school organization**. Use its versioned `/exec` URL. If organization-only access is unavailable or Google does not supply a usable school identity, stop setup and ask the school Workspace administrator for an approved route.
5. Complete a flight as the rostered school tester on a representative student device. Confirm that exactly one row appears in the teacher's `Flights` tab with the correct fuel and Pluto status. Try the `/exec` URL from a signed-out browser, a personal account, and a school account outside the allowed roster. Verify each is denied and the Sheet itself is unavailable to students. Verify **General access: Restricted** again and confirm the actual teacher can open both tabs. Keep the test URL private.

## Enable classroom tracking after those checks pass

1. With tracking still in `test` mode, the authorized teacher checks the 26-student roster against the school's account directory and fills `Roster` with verified school emails and names in the matching columns. Use one row per account. The roster image alone may lack school emails. Keep it in the approved restricted school workflow. Preserve the fictional test result separately or clear the test row before using the sheet as a class record.
2. Change `CLASSROOM_MODE` to `live` and remove the fictional roster entry. Give students only the `/exec` link through the usual restricted classroom channel. Spot-check sign-in and teacher readback on managed Chromebooks and iPads. Remove or change `CLASSROOM_MODE` to disable new launches and writes.
3. Use the private `Flights` tab for timestamp, school email, fuel, and Pluto completion. To show completion counts beside the private roster, add a `Completed flights` header in C1 and enter `=IF(A2="","",COUNTIF(Flights!C:C,A2))` in C2, then fill down. The game is for classroom practice. The answer bank is visible in the game source.

To update a classroom deployment, repack from the desired commit, update the four source files and manifest, and edit the existing deployment to use a new version. Verify the same access settings and test again before distributing it.

## Teacher display

Open the classroom deployment URL with `?view=teacher` appended. This view uses the teacher sign-in allowlist and refreshes every 15 seconds while visible. A rocket lights up after the student saves any complete flight, including flights with zero fuel. The optional top-three display uses each student's best fuel total and breaks ties by the earliest time that total was recorded. It starts hidden on every page load.

Verify the display from both intended teacher accounts and check that a student account cannot open it or retrieve its data. Use the display only with the authorized classroom audience. The projector view uses names from the private Sheet. Keep the teacher URL out of public navigation.

## Class code access (no Google sign-in for players or display)

An alternative to school-account access is now available. The Sheet stays restricted.
Set `ACCESS_MODE` to `code`, `CLASS_CODE` to a private class code of at least 8 characters,
and `TEACHER_PIN` to a different private teacher PIN of at least 8 characters.
Keep both in Script Properties; never commit them or include the teacher PIN in a URL.
Use the student `/exec` link with the class code; students choose their own first name. For no typing, append `#class=<URL-encoded-class-code>` to the student link. Treat this class link as private; anyone who has it can join. The fragment is read using google.script.url.getLocation and is not a server query parameter.
Use `?view=teacher` and the separate PIN for results. Share the teacher PIN only with authorized teachers.
Anyone with the class code can choose a roster name; this is classroom practice, not verified identity.
Neither the roster emails nor results are returned by the student roster endpoint.

Use the same Roster and Flights tabs. For a class without email addresses, Roster column A may
hold unique non-identifying IDs (for example `pilot-01`); column B holds first names,
with last initials only where needed to distinguish names. Existing IDs must remain stable
so saved flights stay associated with the correct student. The existing header labels are
retained for compatibility. Never put this roster in the public repository.
`CLASSROOM_MODE=test` continues to filter to the fictional trial entry; set `live` only
when the actual roster is ready. Set `paused` to disable play and data retrieval.

Deploy as the owner with access **Anyone** to remove Google's sign-in gate. This is a deliberate
access change: application code checks the class code or teacher PIN on every data request.
The generated package includes `Bundled.gs` for projects using one Code.gs: replace the existing
single file with its contents rather than adding it alongside the separate backend/rules files.
For projects using separate files, use Code.gs, RareAirRules.gs, Index.html and Teacher.html instead.
Update the existing deployment to a new version so its current links remain stable.
Test incorrect codes/PINs, a signed-out launch, one completed fictional flight, and teacher readback
before sharing with the class. Google Workspace policy may prohibit an Anyone deployment.

## English-frequency scoring update

The shared scorer now uses the attributed English-usage estimates in frequency.js, not the
old manually assigned 2/4 groups. Scores range from 1 to 5 per accepted answer. Pluto takes 27 fuel; the seventh question is the champion challenge (35 maximum). This is language-usage rarity, not observed classroom response frequency.
See dist/rare-air/SOURCE.md for the formula, data licenses and limitations.

The package includes the same data/rules on the client and server. Flight tickets bind the
scoring version. A game tab left open across a scoring update must reload before a new flight.
Existing roster IDs, access settings and saved records stay in place. New flight saves add
`Scoring version` in column F. Existing completion indicators remain; top-three comparisons
use only the current scoring version to avoid comparing old 2/4 totals with new 1–5 totals.

## Daily seven-question games

The same class code/link opens a new numbered game each calendar day (midnight Pacific).
Game #1 is December 1, 2026. All players receive the same seven-question route for the date.
The teacher display shows only the current daily game; no history is deleted.
Reach Pluto with 27 fuel by question six, then earn 5 on question seven to win champion.
Flights now record champion in column G, game day in H and game number in I. The scorer
version is `english-usage-7q-1`; the existing roster IDs and credentials stay unchanged.
