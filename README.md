# TP4 : Docker et Docker Compose — Application MERN

Application MERN (MongoDB, Express, React, Node.js) conteneurisée avec Docker puis orchestrée avec Docker Compose.
Projet de départ : [wiem-kb/MyAppReact](https://github.com/wiem-kb/MyAppReact).

| Service | Image | Port | Rôle |
| --- | --- | --- | --- |
| `client` | `mern-client` | 3000 | Application React (Vite) servie par `serve` |
| `server` | `mern-server` | 9000 | API Express, se connecte à MongoDB via `MONGO_URI` |
| `mongodb` | `mongo` | 27017 (interne) | Base de données |

Images publiées sur Docker Hub :
[heithem1200/mern-server](https://hub.docker.com/r/heithem1200/mern-server) et
[heithem1200/mern-client](https://hub.docker.com/r/heithem1200/mern-client).

## Structure

```text
MyAppReact/
├── Client/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── src/App.jsx
├── Server/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── src/index.mjs
├── docker-compose.yml
└── docs/screenshots/
```

## Démarrage rapide

```bash
git clone https://github.com/heithem1200/tp4-docker-mern.git
cd tp4-docker-mern
docker compose up --build
```

Puis ouvrir http://localhost:3000 : la page affiche « API is running » et « MongoDB : connected ».

## Étapes réalisées

### 1. Cloner le projet

```bash
git clone https://github.com/wiem-kb/MyAppReact.git
cd MyAppReact
```

Le projet contient deux dossiers : `Client` (React + Vite) et `Server` (Express).
Les noms commencent par une majuscule : les commandes utilisent donc `./Client` et `./Server`.

Le serveur d'origine ne se connectait pas à MongoDB. Le paquet `mongoose` a été ajouté et le serveur lit l'URL de connexion dans la variable d'environnement `MONGO_URI`.
La route `GET /api/health` renvoie aussi l'état de la base, affiché par le client.

![Clonage du projet](docs/screenshots/01-clone-structure.png)

### 2. Dockerfiles

`Server/Dockerfile` :

```dockerfile
FROM node:lts-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

ENV MONGO_URI=mongodb://mongodb:27017/mern

EXPOSE 9000

CMD ["npm", "start"]
```

`Client/Dockerfile` :

```dockerfile
FROM node:lts-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

RUN npm install -g serve

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]
```

Chaque dossier contient un `.dockerignore` qui exclut `node_modules` (et `dist` pour le client), afin que les dépendances soient installées dans l'image Linux.

```bash
docker build -t mern-server ./Server
docker build -t mern-client ./Client
```

L'énoncé écrit `docker build -t mern-server ./client` pour le client : le bon nom d'image est `mern-client`.

![Construction de l'image serveur](docs/screenshots/02-build-server.png)
![Construction de l'image client](docs/screenshots/03-build-client.png)

### 3. Réseau Docker

```bash
docker network create mern-network
```

### 4. MongoDB

```bash
docker run -d --name mongodb --network mern-network mongo
```

### 5. Serveur et client

```bash
docker run -d --name server --network mern-network -p 9000:9000 mern-server
docker run -d --name client --network mern-network -p 3000:3000 mern-client
```

![Conteneurs lancés à la main](docs/screenshots/04-docker-run.png)
![API sur le port 9000](docs/screenshots/05-api-health.png)
![Client sur le port 3000](docs/screenshots/06-client-browser.png)

Nettoyage avant Docker Compose :

```bash
docker rm -f client server mongodb
docker network rm mern-network
```

### 6. Docker Compose

```yaml
services:
  mongodb:
    image: mongo
    container_name: mongodb
    networks:
      - mern-network
    volumes:
      - mongo-data:/data/db

  server:
    build: ./Server
    image: mern-server
    container_name: server
    ports:
      - "9000:9000"
    networks:
      - mern-network
    depends_on:
      - mongodb
    environment:
      - MONGO_URI=mongodb://mongodb:27017/mern

  client:
    build: ./Client
    image: mern-client
    container_name: client
    ports:
      - "3000:3000"
    networks:
      - mern-network
    depends_on:
      - server

networks:
  mern-network:
    driver: bridge

volumes:
  mongo-data:
```

```bash
docker compose up --build
```

Dans le réseau Compose, le serveur joint MongoDB avec le nom du service, `mongodb`, comme nom d'hôte.

![docker compose up --build : construction et création des ressources](docs/screenshots/07a-compose-build.png)
![docker compose up --build : logs des trois services](docs/screenshots/07-compose-up.png)
![docker compose ps](docs/screenshots/08-compose-ps.png)
![Application lancée avec Compose](docs/screenshots/09-compose-browser.png)

Arrêt : `docker compose down` (ajouter `-v` pour supprimer le volume de données).

### 7. Publication sur Docker Hub

```bash
docker login -u heithem1200
docker tag mern-server heithem1200/mern-server:1.0
docker tag mern-client heithem1200/mern-client:1.0
docker push heithem1200/mern-server:1.0
docker push heithem1200/mern-client:1.0
```

![Push sur Docker Hub](docs/screenshots/10-docker-push.png)
![Images sur Docker Hub](docs/screenshots/11-dockerhub.png)

### 8. Dépôt GitHub

```bash
git remote rename origin upstream
git remote add origin https://github.com/heithem1200/tp4-docker-mern.git
git rm -r --cached Server/node_modules
git add .
git commit -m "TP4 : conteneurisation MERN avec Docker et Docker Compose"
git push -u origin main
```

![git push](docs/screenshots/12-git-push.png)
![Dépôt GitHub](docs/screenshots/13-github.png)
