---
title: 'PHP 8.3+: Refactoring con Classi Readonly, Tipi DNF e PSR-12'
slug: php-83-readonly-classes-dnf-types-refactoring
locale: it
category: Buenas prácticas
meta_description: >-
  Riscrivi il codice legacy in PHP 8.3 usando classi readonly e tipi DNF secondo
  lo standard PSR-12 per architetture immutabili e affidabili.
summary: >-
  Modernizza classi di servizio e DTO legacy in PHP 8.3 sfruttando classi
  readonly immutabili, tipi DNF e gli standard di formattazione PSR-12.
faq:
  - q: >-
      Qual è il vantaggio di usare readonly class anziché singole proprietà
      readonly?
    a: >-
      Dichiarare l'intera classe readonly previene la creazione di proprietà
      dinamiche a runtime e impone l'immutabilità a tutti i campi definiti senza
      dover ripetere la parola chiave.
  - q: Cosa sono i tipi DNF in PHP 8.3 e come migliorano il codice?
    a: >-
      La Forma Normale Disgiuntiva (DNF) combina tipi di intersezione
      all'interno di tipi unione, come (A&B)|C, permettendo vincoli rigorosi
      senza ricorrere a interfacce fittizie o controlli manuali.
status: published
published_at: '2026-12-11'
---

## Modernizzazione dell'Architettura in PHP 8.3 con Classi Readonly e Tipi DNF

Il codice PHP legacy presenta spesso due criticità strutturali: la mutabilità non controllata dello stato degli oggetti e l'assenza di contratti di tipo rigorosi nelle firme dei metodi. Grazie al consolidamento delle **classi readonly** e dei **tipi DNF (Disjunctive Normal Form)** in PHP 8.2 e PHP 8.3, gli sviluppatori possono convertire routine fragili in modelli di dominio sicuri e verificabili staticamente.

### Il Problema: Stato Mutabile e Validazioni Manuali

Nelle vecchie versioni di PHP, le classi di servizio e i DTO facevano affidamento su setter permissivi e controlli difensivi manuali con `instanceof`. Di conseguenza, i docblock diventavano presto disallineati rispetto al codice reale, facilitando la comparsa di bug ed effetti collaterali.

```php
// PRIMA: Codice legacy esposto a mutazioni e controlli difensivi lenti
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
     * Elaborazione senza vincoli di tipo a livello di compilatore.
     * @param mixed $token
     */
    public function process($token)
    {
        if (!($token instanceof SecurityToken && $token instanceof Stringable) && !is_string($token)) {
            throw new InvalidArgumentException('Token non valido');
        }
        // Logica soggetta a mutazioni impreviste
    }
}
```

### La Soluzione: Classi Readonly e Tipi DNF con PSR-12

Dichiarare un'intera classe come `readonly` impedisce l'aggiunta di proprietà dinamiche e assicura che nessuna proprietà venga modificata dopo l'esecuzione del costruttore. Inoltre, i tipi DNF consentono di definire unioni di intersezioni come `(SecurityToken&Stringable)|string`, eliminando i controlli manuali all'interno dei metodi.

```php
// DOPO: Architettura moderna, immutabile e rigorosamente tipizzata
declare(strict_types=1);

namespace App\Billing;

use App\Security\SecurityToken;
use App\Logging\Loggable;
use Stringable;

/**
 * Processore di pagamenti immutabile conforme agli standard PSR-12.
 */
readonly class PaymentProcessor
{
    public function __construct(
        private GatewayClient $gateway,
        private (Loggable&AuditInterface)|null $logger = null,
        private string $environment = 'production'
    ) {}

    /**
     * Elabora la transazione garantendo conformità nativa.
     *
     * @param (SecurityToken&Stringable)|string $token Identificativo valido
     * @return bool Risultato dell'operazione
     */
    public function process((SecurityToken&Stringable)|string $token): bool
    {
        $rawToken = (string) $token;
        return $this->gateway->charge($rawToken);
    }
}
```

### Valore con Code Formatter & Auto-Doc AI

L'uso di strumenti avanzati di formattazione e documentazione automatica offre:
1. **Standardizzazione PSR-12**: Le firme con tipi DNF estesi vengono suddivise su più righe in modo chiaro, mantenendo la virgola finale conforme alle raccomandazioni.
2. **Documentazione Semantica**: Gli analizzatori statici (PHPStan/Psalm) interpretano i tipi DNF nativi, consentendo alla documentazione generata dall'IA di concentrarsi sulla logica di business.

### Checklist di Refactoring
- Inserire `declare(strict_types=1);` in cima a ciascun file sorgente.
- Trasformare classi stateless e DTO in `readonly class`.
- Sostituire le verifiche manuali `instanceof` con tipi DNF nativi.
- Verificare la corretta chiusura di graffe e parentesi per evitare errori di parsing.
