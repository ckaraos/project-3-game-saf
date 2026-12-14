# Escape the Darkness — Sprint 4
2D singleplayer horror-escape-game voor Aventus. Team: Safa en Christos. Ontsnap uit drie kamers door een sleutel en aanwijzing te vinden, de vijand te ontwijken en de uitgangscode in te voeren.

## Installatie
Benodigd: moderne browser, VS Code met Live Server (of Python 3), Git voor versiebeheer. Geen npm, database, API-sleutel of externe assets nodig.
1. Accepteer de opdracht via https://classroom.github.com/a/WxiPtHyT.
2. Clone de repository die Classroom aanmaakt. De eerdere repository is https://github.com/ckaraos/project-3-game-saf; controleer of Classroom een nieuwe repository aanmaakt.
3. Kopieer de projectbestanden naar de juiste repository. Open de map in VS Code.
4. Open index.html met Live Server. Alternatief: `python3 -m http.server 8000` en open http://localhost:8000. Gebruik geen file:// vanwege ES-modules.

## Speluitleg
WASD of pijltjes bewegen; E gebruikt een voorwerp of deur; F schakelt de zaklamp; Esc pauzeert. Op touchscreens gebruik je de pijltjes en Gebruik-knop. Zoek in kamer 1 de sleutel, in kamer 2 de aanwijzing en in kamer 3 de uitgang. Gebruik het codepaneel en eventueel de hint. Je hebt drie levens. De batterij wordt deels opgeladen bij een nieuwe kamer. Bij verlies of winst kun je opnieuw beginnen. Geluid kan in de instellingen aan of uit.

## Architectuur en configuratie
index.html bevat schermen, css/style.css de responsieve vormgeving. js/game.js bestuurt de game loop en schermen; player.js regelt beweging en botsingen, levels.js de kamers, inventory.js de voorwerpen, puzzles.js de codecontrole, flashlight.js de batterij en enemies.js de vijand. Canvas tekent de wereld. Web Audio genereert korte geluidseffecten; geen doorlopende soundtrack. localStorage bewaart alleen escapeBest en escapeSound. Geen accounts of tracking. Geen .env of backend. De puzzelcode is zichtbaar in de clientcode en is geen beveiligingsgeheim.

## Samenwerking en deployment
Voorgestelde taakverdeling: Safa — menu, inventory, puzzel, zaklamp en documentatie; Christos — beweging, kamers, vijand en levens. Beide testen en reviewen. Maak eigen feature-branches, commit eigen wijzigingen, push en open pull requests naar main. Laat de ander reviewen. Publiceer eventueel via GitHub Pages (Settings > Pages > main/root), indien toegestaan. Niet gepubliceerd of gepusht vanuit deze sessie.

## Testen en bekende beperkingen
JavaScript-syntax en losse functies voor beweging, botsing, inventory, code, batterij en vijandschade zijn gecontroleerd. Browsernavigatie werd geblokkeerd in de testomgeving. Volledige gameplay, echte mobiele apparaten, Safari, Firefox en Chrome moeten nog worden getest. Zie TESTRAPPORT.md. De game gebruikt eenvoudige zelfgetekende Canvas-personages, geen externe pixelart. Multiplayer valt buiten scope.

## Troubleshooting
Leeg scherm: start via Live Server en controleer de console. Poort bezet: kies 8001. Geen geluid: schakel geluid in en klik op een knop. Geen beweging: sluit het pauze- of puzzelscherm. Wis lokale sitegegevens om beste tijd en instellingen te verwijderen.

## Sprint 5 – verbeteringen
De interface toont levens, batterij en inventaris afzonderlijk. De gevonden code blijft zichtbaar in de inventaris. Sleutels en deuren zijn herkenbaarder getekend. Bij het verlaten van het tabblad pauzeert de game automatisch. Instellingen hebben een eigen spelstatus. Dit zijn voorgestelde kwaliteitsverbeteringen, niet gebaseerd op gedocumenteerde gebruikersfeedback. De acht eerder opgegeven Pass-resultaten gelden voor de eerdere versie; test deze versie opnieuw.

## Sprint 5 – Professional edition
Nieuwe lokaal getekende SVG-achtergrond, Canvas-renderer (js/render.js), loopanimatie, richtinggevoelige zaklamp en voetstapgeluiden. De drie bestaande kamers en puzzelregels blijven behouden. Geluid inschakelen via Instellingen. De zaklamp wordt bij een nieuwe kamer weer geactiveerd. Geen externe media nodig. De verlichting is een visueel effect en houdt geen rekening met muur-occlusie. Geen doorlopende soundtrack. Syntaxcontrole geslaagd; browsernavigatie geblokkeerd, volledige gameplay opnieuw testen.

## Final Edition
Het hoofdmenu, de personages, interactieaanwijzingen en mobiele vormgeving zijn verbeterd. De bestaande spellogica en drie kamers zijn behouden. Geen extra frameworks of installaties nodig.
# project-3-game-saf
