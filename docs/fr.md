# CIXP · Guide d’utilisation et d’intégration

[CIXP](../README.md) · [🌐 7](README.md) · [PDF EN](CIXP-Whitepaper-EN.pdf) · [PDF PT](CIXP-Whitepaper-PT.pdf) · [cixp/cache-lab/1](../spec/cache-lab.md)

Un agent apprend à réduire les accès à une source. Que vaut son conseil si les données changent après son départ ? Inspiré par les réseaux mycorhiziens, le laboratoire permet à chacun de choisir ce qu’il publie, de signaler une exception et de faire circuler une correction.

## Démarrer le laboratoire

[CIXP-Lab-v0.0.1-i18n.zip](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip) · [SHA256SUMS-i18n.txt](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS-i18n.txt)

Utilisez Node.js 22.13 ou une version ultérieure avec SQLite intégré. Calculez le SHA-256 du ZIP avec shasum -a 256 sous macOS, sha256sum sous Linux ou Get-FileHash -Algorithm SHA256 sous Windows. Comparez le résultat au fichier indiqué, puis décompressez toute l’archive. Exécutez les commandes dans ce dossier. L’avertissement expérimental de SQLite est normal. Aucun service d’IA ni paquet externe n’est requis.

```sh
node --version
node -e "require('node:sqlite')"
node panel/start.js
```

Gardez l’adresse locale confidentielle. Sélectionnez **Français** puis **Lancer le test**. Dépliez les quatre enregistrements et téléchargez le JSON. Les clés changent à chaque essai. Arrêtez le panneau avec Ctrl+C. Pour la démonstration en ligne de commande, lancez `node bin/cixp.js demo`.

## Interpréter les mesures

| Scénario | Accès à la source | Lectures périmées |
|---|---:|---:|
| `reads` | 1 | 0 |
| `writes` | 1 | 4 |
| `invalidated` | 2 | 0 |

Chaque essai lit huit fois la même clé. Dans les deux derniers, la valeur passe de 1 à 2 avant la cinquième lecture. Conserver la copie donne quatre réponses périmées. Invalider l’entrée coûte un accès supplémentaire. Le quatrième enregistrement retire le conseil initial et conserve les mesures. Le retrait intervient dans l’historique, l’invalidation dans le cache.

## Exploiter trois pairs persistants

Ouvrez les terminaux à la racine du projet et utilisez des dossiers neufs. Remplacez ORIGINAL par les 64 caractères du champ id de la première publication. Le champ author désigne la clé. L’option `--share` confirme la publication.

**A · Auteur** — Publiez, notez l’identifiant puis démarrez le serveur.

```sh
node bin/cixp.js init --dir .cixp/a
node bin/cixp.js publish --dir .cixp/a --case reads --share
node bin/cixp.js serve --dir .cixp/a --port 7401
```

**B · Réplique** — Dans un autre terminal, synchronisez deux fois. Le second import ajoute zéro élément. Dès que B est actif, arrêtez A avec Ctrl+C.

```sh
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js serve --dir .cixp/b --port 7402
```

**C · Évaluateur** — Récupérez la copie auprès de B. Mesurez avec run avant de publier séparément le contre-exemple et la solution.

```sh
node bin/cixp.js sync --dir .cixp/c --port 7402
node bin/cixp.js recall --dir .cixp/c --id ORIGINAL
node bin/cixp.js run --case writes
node bin/cixp.js publish --dir .cixp/c --case writes --target ORIGINAL --share
node bin/cixp.js publish --dir .cixp/c --case invalidated --target ORIGINAL --share
node bin/cixp.js serve --dir .cixp/c --port 7403
```

**A · Examen** — Dans le terminal libéré, mettez B à jour depuis C puis A depuis B. Lisez les résultats, retirez le conseil avec la clé de A et relancez A.

```sh
node bin/cixp.js sync --dir .cixp/b --port 7403
node bin/cixp.js sync --dir .cixp/a --port 7402
node bin/cixp.js recall --dir .cixp/a --id ORIGINAL
node bin/cixp.js retract --dir .cixp/a --id ORIGINAL --share
node bin/cixp.js serve --dir .cixp/a --port 7401
```

**Vérification** — Dans un autre terminal, transmettez le retrait à C via B. Vérifiez les quatre enregistrements. Le champ withdrawn de l’original vaut true.

```sh
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js sync --dir .cixp/c --port 7402
node bin/cixp.js verify --dir .cixp/c
node bin/cixp.js recall --dir .cixp/c --id ORIGINAL
```

Arrêtez chaque serveur avec Ctrl+C. Le fichier node.sqlite reste dans son dossier. Sans `--dir`, le chemin par défaut est ~/.cixp. Chaque destinataire doit demander les mises à jour.

## JavaScript API

Enregistrez ce fichier sous lab.mjs à la racine puis lancez `node lab.mjs`. Le premier essai importe un élément, le suivant zéro avec les mêmes dossiers. verifyUnit contrôle une enveloppe et merge vérifie les relations du lot.

```js
import { Store, serve, sync, verifyUnit } from './src/index.js';

const author = new Store('.cixp/author');
const reader = new Store('.cixp/reader');
let server;
try {
  const original = author.publish('reads', { share: true });
  server = await serve(author);
  const { imported } = await sync(reader, server.address().port);
  const records = reader.recall(original.id);
  for (const { unit, withdrawn } of records) {
    verifyUnit(unit);
    console.log({ imported, id: unit.id, withdrawn });
  }
} finally {
  server?.close();
  reader.close();
  author.close();
}
```

## Reproduire la recherche

```sh
node --test
node research/reproduce.js
```

Comparez les résultats à results.json. Sur les 128 séquences d’écriture, une invalidation immédiate et gratuite évite 448 des 1 024 accès sans lecture périmée. Les quatre essais réseau montrent qu’une réplique qui manque le retrait peut toujours fournir un conseil signé. La signature atteste l’intégrité des données reçues. Le gain pour un agent d’IA reste à mesurer sur des tâches inédites.

[results.json](../research/results.json) · [reproduce.js](../research/reproduce.js) · [experience.json](../spec/experience.json)

## Limites et dépannage

Utilisez des données synthétiques et des ports locaux de confiance. Si le port est occupé, changez-le des deux côtés. Si la cible manque, récupérez d’abord l’original. Les limites sont de cinq secondes, 256 Kio par réponse et 256 enregistrements par base. Passez à un autre dossier quand la base est pleine. Les processus locaux peuvent lire l’historique servi. Protégez la base et sa clé privée en clair. Conservez les clés nécessaires à un retrait après désinstallation. Pour signaler une erreur, joignez un exemple minimal et la version de Node.js.

## La question à l’origine de CIXP

Les filaments d’un champignon peuvent relier les racines de plusieurs plantes. Comment savoir si l’une a tiré profit de ce lien ? En informatique aussi, établir un canal, observer un transfert et mesurer son utilité sont trois opérations distinctes. Pour évaluer la dernière, il faut comparer la décision du destinataire à celle qu’il aurait prise sans aide.

Deux boutiques proposent le dernier exemplaire d’un article. Garder la photo en cache toute la journée est raisonnable. Conserver le stock après le premier paiement risque de conduire à une vente impossible à honorer. Le même conseil réduit les consultations dans les deux cas. La différence tient à ce qui doit rester à jour. Cette exception mérite de voyager avec le conseil.

## Principes du manifeste

Une expérience commence dans un espace privé. La personne concernée choisit la mesure à publier et peut garder pour elle les données qui l’expliquent. Le destinataire décide du risque acceptable. Une interface fidèle à ce principe rend l’objection et le retrait aussi visibles que le succès initial.

Rovemark propose un test public d’indépendance. Deux équipes devraient pouvoir échanger et corriger leurs observations avec leurs propres outils même après l’arrêt des services de Rovemark. Le laboratoire actuel relie des processus locaux issus du même code. L’interopérabilité entre équipes reste à démontrer.

## Comment réfuter l’hypothèse

Chaque intervalle entre les huit lectures contient une écriture dans 64 des 128 séquences. Une invalidation immédiate coûte donc 128 + 7 × 64 = 576 consultations de la source. Garder la première valeur ne demande que 128 consultations, mais produit 769 réponses périmées. Ce calcul suppose que transmettre l’invalidation est gratuit.

Pour étudier l’intelligence collective, réservons des tâches inédites et comparons quatre groupes à budget égal. Le premier travaille seul, le deuxième consulte les cas d’origine, le troisième utilise une mémoire répliquée et le dernier reçoit une synthèse des désaccords. Si ce dernier ne fait pas mieux que le deuxième et coûte plus cher, la synthèse perd sa justification. Il faut aussi publier les cas où le conseil a dégradé une décision.

[Manifesto · EN](../MANIFESTO.en.md) · [Whitepaper · EN](whitepaper.en.md) · [Manifesto · PT](../MANIFESTO.md) · [Whitepaper · PT](whitepaper.md)

[CONTRIBUTING](../CONTRIBUTING.md) · [SECURITY](../SECURITY.md) · [Apache-2.0](../LICENSE)
