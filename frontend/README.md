# HederaFit Frontend (Demo Scaffold)

Ce projet est un **squelette fonctionnel** de l'application HederaFit :

- Next.js 14 (App Router)
- TailwindCSS
- Thème dark/light avec `next-themes`
- Pages:
  - `/` (home)
  - `/dashboard` (solde FITX + smart shoes démo)
  - `/marketplace` (produits démo)
  - `/friends`
  - `/messages`
  - `/ai-plan`
  - `/admin`
  - `(auth)/register`, `(auth)/login`

Les modules Hedera (SDK) et HCS sont présents sous forme **simplifiée / démo**.
Tu peux maintenant :

```bash
npm install
npm run dev
```

Puis ouvrir `http://localhost:3000`.

Ensuite, remplace progressivement les implémentations "démo" par les versions complètes connectées à ta vraie infrastructure Hedera (comptes, topics, smart contracts, etc.).
