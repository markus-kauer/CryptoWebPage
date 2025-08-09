## welcher branch?
git branch -a  

## main in welcome...-test mergen

git checkout Welcome-seiten-programmier-test

git switch Welcome-seiten-programmier-test

git merge main

### Falls Git Merge-Konflikte anzeigt, musst du diese manuell in den betroffenen Dateien lösen. Danach: 

git add .
git commit -m "Merge main into Welcome-seiten-programmier-test"


### Änderungen pushen (optional, falls du remote arbeitest)
git push origin Welcome-seiten-programmier-test

### vergleich testen

git diff main Welcome-seiten-programmier-test




