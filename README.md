# Yoga App

Application de réservation de séances pour un studio de yoga.

- `back/` : API REST Spring Boot 3 (Java 21), base MySQL lancée avec Docker
- `front/` : application Angular 19

## Prérequis

- Java 21 (JDK) et Maven 3.9.3 ou plus
- Node.js et npm
- Docker Desktop (démarré)

## Installation

```bash
git clone https://github.com/Nano315/yoga-app.git
cd yoga-app
cd front && npm install && cd ..
```

Le back n'a rien à installer : Maven télécharge les dépendances au premier lancement.

Toutes les commandes ci-dessous partent de la racine `yoga-app/`.

## Lancer l'application

### 1. Le back (port 8080)

```bash
cd back
mvn spring-boot:run
```

Spring Boot démarre automatiquement le conteneur MySQL défini dans `back/compose.yaml`.

Au premier lancement, créer l'utilisateur admin en exécutant le script `back/src/main/resources/sql/insert_user.sql` dans la base (voir `back/README.md`). Identifiants : `yoga@studio.com` / `test!1234`.

Pour pouvoir créer des sessions, la base doit contenir au moins un professeur, par exemple :

```sql
INSERT INTO teachers (first_name, last_name, created_at, updated_at) VALUES ('Margot', 'DELAHAYE', NOW(), NOW());
```

### 2. Le front (port 4200)

```bash
cd front
npm run start
```

L'application est disponible sur http://localhost:4200.

## Lancer les tests

### Back : tests unitaires et d'intégration (JUnit 5, Mockito)

```bash
cd back
mvn clean verify
```

- Les tests d'intégration utilisent une base **H2 en mémoire** : ni Docker ni MySQL ne sont nécessaires.
- La commande échoue si la couverture descend sous 80 % (instructions, branches, lignes, méthodes, classes).
- Le package `dto` est exclu de la couverture.
- Rapport : `back/target/site/jacoco/index.html`

### Front : tests unitaires et d'intégration (Jest)

```bash
cd front
npm run test:coverage
```

- La commande échoue si la couverture descend sous 80 % (instructions, branches, fonctions, lignes).
- Rapport : `front/coverage/jest/index.html`
- `npm test` lance les tests sans la couverture.

### Front : tests end-to-end (Cypress)

Le back-end est simulé avec `cy.intercept`, il n'a pas besoin d'être lancé.

1. Démarrer le front avec la couverture activée (et le laisser tourner) :

   ```bash
   cd front
   npx ng run yoga:serve-coverage
   ```

2. Dans un autre terminal, lancer les tests :

   ```bash
   cd front
   npx cypress run
   ```

3. Générer le rapport de couverture :

   ```bash
   npm run e2e:coverage
   ```

- Rapport : `front/coverage/lcov-report/index.html`
- `npm run e2e` lance les tests dans l'interface Cypress.

## Couverture obtenue

Une copie des rapports HTML est versionnée dans `rapports-couverture/` (`back/`, `front-jest/`, `front-e2e/`) : ouvrir le fichier `index.html` de chaque dossier.

| Partie | Instructions | Branches | Lignes |
|---|---|---|---|
| Back (JaCoCo) | 99,4 % | 97,3 % | 99,4 % |
| Front (Jest) | 95,5 % | 93,8 % | 95,1 % |
| Front (Cypress) | 88,6 % | 90,4 % | 88,1 % |
