---
title: 'PHP 8.3+ : Refactorisation avec Classes Readonly, Types DNF et PSR-12'
slug: php-83-readonly-classes-dnf-types-refactoring
locale: fr
category: Buenas prácticas
meta_description: >-
  Refactorisez votre code PHP hérité vers PHP 8.3 avec des classes readonly, des
  types DNF et la norme PSR-12 pour un code propre et immuable.
summary: >-
  Modernisez les modèles de domaine et services PHP hérités grâce aux classes
  readonly, aux types DNF (Forme Normale Disjonctive) et aux standards PSR-12.
faq:
  - q: >-
      Quel est l'intérêt d'une classe readonly par rapport à des propriétés
      individuelles ?
    a: >-
      Une classe readonly interdit l'ajout dynamique de propriétés et garantit
      que l'ensemble des propriétés déclarées reste strictement immuable sans
      nécessiter le mot-clé sur chaque propriété.
  - q: Quand convient-il d'utiliser les types DNF en PHP 8.3 ?
    a: >-
      Les types DNF sont recommandés lorsqu'un paramètre doit satisfaire
      simultanément plusieurs interfaces (intersection) tout en autorisant une
      alternative comme une chaîne de caractères ou null (union).
status: published
published_at: '2026-12-11'
---

## Modernisation de l'Architecture en PHP 8.3 avec Classes Readonly et Types DNF

Le code PHP hérité souffre fréquemment de deux faiblesses conceptuelles majeures : un état interne mutable et incontrôlé, et une absence de rigueur dans le typage des méthodes. Avec la maturité des **classes readonly** et la généralisation des **types DNF (Disjunctive Normal Form)** en PHP 8.2 et PHP 8.3, il est désormais simple de concevoir des architectures robustes et vérifiables dès la compilation.

### Le Problème de l'État Mutable et des Vérifications Manuelles

Dans les versions antérieures, les développeurs multipliaient les méthodes d'accès (setters), les annotations PHPDoc non vérifiables et les contrôles défensifs manuels via `instanceof` au début de chaque fonction. Cette approche favorisait les régressions et les incohérences de données.

```php
// AVANT : Code hérité vulnérable aux mutations et vérifications manuelles
class LegacyPaymentService
{
    private $gateway;
    private $logger;
    private $environment;

    public function __construct($gateway, $logger, $environment)
    {
        $this->gateway = $gateway;
        $this->logger = $logger;
        $this->environment = $environment;
    }

    /**
     * Traitement sans contrat de type strict au niveau du langage.
     * @param mixed $token
     */
    public function process($token)
    {
        if (!($token instanceof SecurityToken && $token instanceof Stringable) && !is_string($token)) {
            throw new InvalidArgumentException('Token invalide');
        }
        // Traitement exposé aux modifications d'état
    }
}
```

### La Solution : Classes Readonly et Types DNF sous PSR-12

En déclarant une classe avec le mot-clé `readonly`, toutes ses propriétés deviennent immuables dès la fin du constructeur, et toute création de propriété dynamique est interdite. Les types DNF permettent quant à eux d'exprimer des règles sophistiquées comme `(SecurityToken&Stringable)|string`, éliminant les vérifications impératives répétitives.

```php
// APRÈS : Architecture moderne, immuable et strictement typée
declare(strict_types=1);

namespace App\Billing;

use App\Security\SecurityToken;
use App\Logging\Loggable;
use Stringable;

/**
 * Service de paiement immuable conforme au standard PSR-12.
 */
readonly class PaymentProcessor
{
    public function __construct(
        private GatewayClient $gateway,
        private (Loggable&AuditInterface)|null $logger = null,
        private string $environment = 'production'
    ) {}

    /**
     * Exécute la transaction avec validation native du contrat.
     *
     * @param (SecurityToken&Stringable)|string $token Jeton cryptographique validé
     * @return bool Résultat de l'exécution
     */
    public function process((SecurityToken&Stringable)|string $token): bool
    {
        $rawToken = (string) $token;
        return $this->gateway->charge($rawToken);
    }
}
```

### Synergie avec Code Formatter & Auto-Doc AI

L'emploi d'outils modernes de formatage et de génération documentaire garantit :
1. **Lisibilité PSR-12** : Les listes de paramètres complexes avec types DNF sont indentées avec élégance, avec un paramètre par ligne.
2. **Génération PHPDoc Ciblée** : Les analyseurs statiques (PHPStan/Psalm) exploitant les types DNF natifs, la documentation IA se focalise exclusivement sur la valeur métier.

### Liste de Contrôle pour la Refactorisation
- Activer la directive `declare(strict_types=1);` dans chaque fichier.
- Transformer les DTOs et services sans état mutable en `readonly class`.
- Remplacer les gardes `instanceof` manuelles par des types DNF natifs.
- Valider la fermeture correcte des accolades et parenthèses pour écarter toute erreur de syntaxe.
