Présentation - HederaFit (Démo)

Objectif
- Préparer une démo locale complète montrant le fonctionnement décentralisé de HederaFit : wallet, marketplace, rewards on-chain, lecture/publish HCS.

Pré-requis
- Node.js 18+ installé
- MetaMask installé (ou un wallet compatible EVM) pour la démo desktop
- (Optionnel) Compte Hedera testnet avec OPERATOR_ID / OPERATOR_KEY si vous voulez publier sur HCS topics protégés

Fichiers clés modifiés
- Frontend
  - `components/ConnectWallet.tsx` : connecteur MetaMask
  - `lib/hedera/*` : wrappers adaptés pour utiliser l'injected provider (MetaMask)
  - `components/bluetooth/AutoRewardShoes.tsx` : mode Demo toggle (seuil bas) pour accélérer récompenses pendant la démo
  - `app/wallet/page.tsx` : affichage solde FITX + "Request 20 FITX (test)" via backend dev
  - `app/transactions/page.tsx` : lecture HCS via mirror node
  - `app/publish/page.tsx` : publier messages HCS depuis le navigateur (dev only)

- Backend
  - `backend/index.js` : endpoints dev `/mint-test`, `/add-product` (pour faciliter la préparation localement). Attention : backend utilise des clés opérateur — ne pas exposer en prod.

Démo - scénario (10 minutes)
1) Lancer le backend (dev)
```powershell
cd .\backend
npm install
# créer .env avec au minimum : HEDERA_RPC, OPERATOR_KEY, OPERATOR_ID, REWARD_ADDRESS, FITX_ADDRESS, MARKETPLACE_TOPIC_ID
node .\index.js
```

2) Lancer le frontend
```powershell
cd .\frontend
npm install
npm run dev
# ouvrir http://localhost:3000
```

3) Connecter le wallet
- Cliquer "Connect Wallet" (navbar) et autoriser MetaMask.
- Vérifier que `localStorage.evmAddress` est défini et que l'adresse apparaît dans la navbar.

4) Wallet page
- Aller sur `/wallet`.
- Cliquer `Request 20 FITX (test)` (nécessite que l'opérateur backend soit admin du token FITX). Après quelques secondes, cliquer `Refresh` pour voir le solde.

5) AutoReward (démo)
- Aller sur une page contenant `Smart Shoes` (ex: dashboard où le composant est intégré).
- Dans la carte `Smart Shoes`, cliquer `Start Simulation`.
- Ouvrir `Rewards automatiques` et activer `Demo` (toggle ON) — la récompense se déclenchera rapidement (seuil faible) et MetaMask demandera de signer la transaction `rewardUser`.
- Après confirmation, voir le tx hash dans la zone logs et vérifier le solde FITX dans `/wallet`.

6) Marketplace
- Aller sur `/marketplace`, cliquer `Buy with FITX` sur un item (MetaMask signera la tx si le token & contrats sont sur le même réseau).

7) HCS
- Lire messages : `/transactions` pour lire messages HCS via mirror nodes.
- Publier messages (dev only): `/publish` (nécessite operator credentials si topic fermé).

Notes de sécurité & points à mentionner
- Le backend contient des endpoints de commodité (`/mint-test`, `/add-product`) et utilise la clé opérateur : ce n'est pas décentralisé — à remplacer en production.
- Ce que nous avons décentralisé : transactions utilisateurs (buy, reward, chat sends) sont signées côté client via MetaMask; lecture HCS depuis mirror nodes; publication HCS possible (si topic ouvert) côté client.
- Prochaines étapes pour 100% décentralisé : supprimer totalement les endpoints backend (ou les restreindre à admin multisig), rendre les topics ouverts pour soumettre sans clé, et héberger le frontend sur IPFS/Arweave.

Checklist pour la présentation
- [ ] Backend démarré
- [ ] Frontend démarré
- [ ] MetaMask connecté
- [ ] Demo mode activé (AutoReward)
- [ ] Buy flow testé
- [ ] HCS read/publish montré

Si vous voulez, je peux maintenant :
- Ajouter WalletConnect (mobile) rapidement,
- Mettre en place un petit script pour publier le frontend sur IPFS,
- Rédiger un court texte de présentation (slides ou points à dire) pour accompagner la démo.

Deployment décentralisé (IPFS)
--------------------------------
Pour publier le frontend de manière décentralisée sur IPFS :

1) Préparer l'export statique
```powershell
cd .\frontend
npm install
npm run build
npm run export
# le contenu exporté sera dans ./out
```

Note: `next export` fonctionne uniquement si votre app est exportable en statique. Certaines pages Next (server components, API routes) ne sont pas exportables — vérifiez les erreurs du `next export`.

2) Publier avec le client `ipfs` (local)
```powershell
# installez IPFS (https://docs.ipfs.tech/install/)
cd .\frontend
ipfs add -r out
# la commande retournera un CID; le dernier correspond au dossier racine
# Ex : https://ipfs.io/ipfs/<CID>
```

3) Publier via Web3.Storage (option sans `ipfs` local)
- Créez un compte sur https://web3.storage et récupérez une API key.
- Utilisez l'outil `web3.storage` :
```powershell
npm i -g web3.storage
export WEB3_API_TOKEN="<YOUR_TOKEN>"
web3.storage put out
# la commande retournera un CID
```

4) Script automatisé fourni
- J'ai ajouté `frontend/scripts/deploy-ipfs.ps1` qui construit, exporte puis essaie d'utiliser le `ipfs` CLI. Utilisez :
```powershell
cd .\frontend
# construit et exporte, puis ajoute via ipfs si ipfs CLI présent
powershell -File .\scripts\deploy-ipfs.ps1
```

Limitations
- Si `next export` échoue (app non exportable), l'approche statique ne fonctionnera pas directement. Dans ce cas :
  - Vous pouvez convertir des pages en composants statiques, ou
  - Héberger la partie frontend via a static wrapper + use client-side routes and rely on external APIs (mais cela réintroduit des dépendances), ou
  - Utiliser un service qui héberge Next.js dynamique (Vercel) et référencer le contenu décentralisé séparément.

Je peux vous aider à exécuter ces étapes et vérifier si `next export` fonctionne pour votre code, ou adapter le projet pour qu'il soit exportable si vous souhaitez l'héberger sur IPFS.

Bonne présentation — dites-moi si vous voulez que j'exécute le déploiement IPFS maintenant (je peux préparer la commande et vérifier les erreurs de build/export). 
Bonne présentation — dites-moi ce que vous voulez que j'automatise ensuite.
