# FamilyXmas

Christmas at Bateau Bay 2026 - the family web app (who's coming, plan, meals, games, Secret Santa, photos).

- Live at https://mybaliholiday.kiwi/xmas/
- All the site files are in `xmas/`. Every push to `main` uploads them to the website automatically (`.github/workflows/deploy.yml`).
- Data is saved in the same Firebase project as the other trips, in collections starting `xmas_`. Only family phones can open them: `firestore.rules` has the rules. They don't upload with the site, so paste them into Firebase (Firestore, Rules) and publish.
