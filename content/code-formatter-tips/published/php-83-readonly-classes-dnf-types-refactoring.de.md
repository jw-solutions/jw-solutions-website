---
title: 'PHP 8.3+: Refactoring mit Readonly-Klassen, DNF-Typen und PSR-12'
slug: php-83-readonly-classes-dnf-types-refactoring
locale: de
category: Buenas prácticas
meta_description: >-
  Refaktorisieren Sie Legacy-PHP mit Readonly-Klassen, DNF-Typen und PSR-12 in
  PHP 8.3 für typsichere, unveränderliche Architekturen.
summary: >-
  Modernisieren Sie Legacy-Dienste und DTOs in PHP 8.3 durch unveränderliche
  Readonly-Klassen, DNF-Typen und konsequente PSR-12-Formatierung.
faq:
  - q: >-
      Welchen Vorteil bietet eine readonly-Klasse gegenüber einzelnen
      readonly-Eigenschaften?
    a: >-
      Eine readonly-Klasse schützt das gesamte Objekt vor dynamischen
      Eigenschaften und deklariert alle Eigenschaften automatisch als
      unveränderlich, was Redundanz im Code vermeidet.
  - q: Was sind DNF-Typen und warum sind sie in PHP 8.3 nützlich?
    a: >-
      Disjunctive Normal Form (DNF) ermöglicht Schnittmengen (Intersections)
      innerhalb von Vereinigungstypen (Unions), wie (A&B)|C. Dies erlaubt
      präzise Typverträge ohne Hilfsklassen.
status: published
published_at: '2026-12-11'
---

## Modernisierung von PHP-Architekturen mit Readonly-Klassen und DNF-Typen

Älterer PHP-Code weist häufig zwei wesentliche strukturelle Schwächen auf: unkontrollierbare Zustandsmutationen in Service-Klassen und unzureichend typisierte Methodensignaturen. Mit der Etablierung von **Readonly-Klassen** und **DNF-Typen (Disjunctive Normal Form)** in PHP 8.2 und PHP 8.3 können Entwickler fehleranfällige Konstrukte in typsichere, deterministische Domänenmodelle überführen.

### Das Problem: Veränderlicher Zustand und unvollständige Typverträge

In traditionellem PHP-Code wurden Eigenschaften häufig über Setter-Methoden modifiziert. Typprüfungen fanden über manuelle `instanceof`-Bedingungen zur Laufzeit statt, während PHPDoc-Kommentare bei Refactorings schnell veralteten.

```php
// VORHER: Fehleranfälliger Legacy-Code mit manuellen Laufzeitprüfungen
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
     * Zahlungsabwicklung ohne statische Typprüfung.
     * @param mixed $token
     */
    public function process($token)
    {
        if (!($token instanceof SecurityToken && $token instanceof Stringable) && !is_string($token)) {
            throw new InvalidArgumentException('Ungültiges Token');
        }
        // Anfällig für unerwünschte Zustandsmutationen
    }
}
```

### Die Lösung: Readonly-Klassen und DNF-Typen nach PSR-12

Die Deklaration einer Klasse als `readonly` garantiert, dass sämtliche Eigenschaften nach der Initialisierung im Konstruktor unveränderlich sind. Dynamische Eigenschaften sind vollständig unterbunden. DNF-Typen erlauben zudem präzise Typsignaturen wie `(SecurityToken&Stringable)|string`, was manuelle Validierungen überflüssig macht.

```php
// NACHHER: Saubere, unveränderliche und streng typisierte Architektur
declare(strict_types=1);

namespace App\Billing;

use App\Security\SecurityToken;
use App\Logging\Loggable;
use Stringable;

/**
 * Unveränderlicher Zahlungsverarbeitungsdienst gemäß PSR-12.
 */
readonly class PaymentProcessor
{
    public function __construct(
        private GatewayClient $gateway,
        private (Loggable&AuditInterface)|null $logger = null,
        private string $environment = 'production'
    ) {}

    /**
     * Führt die Abbuchung mit nativer Vertragssicherheit durch.
     *
     * @param (SecurityToken&Stringable)|string $token Kryptografisch validiertes Token
     * @return bool Ergebnis der Verarbeitung
     */
    public function process((SecurityToken&Stringable)|string $token): bool
    {
        $rawToken = (string) $token;
        return $this->gateway->charge($rawToken);
    }
}
```

### Einsatz von Code Formatter & Auto-Doc AI

Automatisierte Werkzeuge zur Formatierung und Dokumentation unterstützen dieses Muster optimal:
1. **PSR-12-Konformität**: Komplexe DNF-Signaturen werden übersichtlich formatiert, wobei Parameter strukturiert mit abschließendem Komma getrennt werden.
2. **Fokussierte Dokumentation**: Da Typbeschränkungen direkt in der Sprache verankert sind, konzentriert sich die KI-gestützte Dokumentation auf fachliche Kontextbeschreibungen statt redundanter Typangaben.

### Checkliste für das Refactoring
- Steht `declare(strict_types=1);` an oberster Stelle jeder PHP-Datei?
- Wurden zustandslose Services und DTOs als `readonly class` definiert?
- Wurden defensive `instanceof`-Prüfungen durch DNF-Typen ersetzt?
- Wurde der Code syntaktisch auf vollständig geschlossene Klammern geprüft?
