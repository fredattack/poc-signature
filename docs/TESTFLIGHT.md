# signIdol sur TestFlight

État au 1er janvier 2027 : Apple examine les documents de HDDev. Rien ne peut être envoyé avant l'ouverture du compte.

## Dès que le compte est ouvert

| Étape | Qui |
|---|---|
| Accepter le contrat Apple Developer et payer l'adhésion | Fred |
| Accepter les contrats dans App Store Connect | Fred |
| Se connecter à Apple dans la commande ci-dessous, avec le code reçu sur l'iPhone | Fred |
| Compiler, signer et envoyer l'app | Expo |
| Ajouter Fred au groupe interne, installer et essayer | Fred |
| Créer le groupe externe, remplir les textes ci-dessous, envoyer à l'examen bêta | À faire ensemble |
| Ouvrir le lien public et l'envoyer aux testeurs | Fred |

Depuis `apps/mobile` :

```bash
eas build --platform ios --profile testers --auto-submit-with-profile production
```

## Deux sortes de testeurs

| Groupe | Combien | Examen par Apple | Invitation |
|---|---|---|---|
| Interne | 100 | Non | Il faut ajouter chaque personne à l'équipe App Store Connect |
| Externe | 10 000 | Oui, pour la première version | Adresse e-mail ou lien public |

Choix conseillé : Fred seul en interne, tous les autres en externe avec le lien public.

## Textes à coller

### Description de la bêta, français

signIdol garde tes autographes de stars. Prends un selfie avec la star, fais-la signer du doigt sur l'écran, et retrouve tous tes autographes dans ta galerie. Tu peux commencer sans compte.

### Description de la bêta, anglais

signIdol keeps your celebrity autographs. Take a selfie with the star, let them sign on the screen with a finger, and find all your autographs in your gallery. You can start without an account.

### À tester, français

- Prends un selfie, fais-le signer, puis retrouve-le dans ta galerie.
- Tourne le téléphone pendant la prise de vue et la signature.
- Crée un compte, par e-mail ou avec Google, et vérifie que tes autographes sont toujours là.
- Change la langue dans les réglages.
- Dis-nous ce qui t'a fait hésiter.

Limite connue : l'e-mail de mot de passe oublié ne part pas encore.

### À tester, anglais

- Take a selfie, have it signed, then find it in your gallery.
- Rotate the phone while taking the photo and while signing.
- Create an account, by email or with Google, and check that your autographs are still there.
- Change the language in the settings.
- Tell us where you hesitated.

Known limit: the forgotten password email is not sent yet.

### Note pour l'examen bêta, anglais

The app works without an account: open it, skip the introduction, take a photo and sign on the screen. An account only backs up the autographs. It can be created in the app with an email address and a password, and deleted from the settings. The camera is used for the selfie only. The location is optional and only keeps the city.

## À fournir par Fred dans App Store Connect

- Adresse e-mail pour les retours des testeurs.
- Nom, téléphone et adresse e-mail de la personne à contacter pour l'examen.
- Adresse de la page de confidentialité, quand elle sera en ligne.

## Connexion avec Google

Tant que l'écran Google est en mode test, chaque testeur doit aussi être inscrit dans Google Cloud, page Cible. Les autres se connectent par e-mail.
