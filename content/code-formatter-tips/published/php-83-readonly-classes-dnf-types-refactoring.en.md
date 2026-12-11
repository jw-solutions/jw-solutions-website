---
title: 'PHP 8.3+: Refactoring with Readonly Classes, DNF Types, and PSR-12'
slug: php-83-readonly-classes-dnf-types-refactoring
locale: en
category: Buenas prácticas
meta_description: >-
  Refactor legacy PHP into rock-solid PHP 8.3 using readonly classes, DNF types,
  and strict PSR-12 standards for pristine, type-safe architectures.
summary: >-
  Modernize legacy domain models and service layers in PHP 8.3 using immutable
  readonly classes, Disjunctive Normal Form (DNF) types, and strict PSR-12
  formatting.
faq:
  - q: >-
      Why should I use readonly classes instead of individual readonly
      properties?
    a: >-
      A readonly class prevents any dynamic properties from being set at runtime
      and automatically turns all defined properties into immutable attributes,
      reducing boilerplate and preventing accidental state alterations.
  - q: What are DNF types and why are they important in PHP 8.3?
    a: >-
      Disjunctive Normal Form (DNF) types allow intersection types wrapped in
      parentheses within union types, such as (A&B)|C. They enable strict static
      type contracts without forcing artificial class hierarchies or runtime
      checks.
status: published
published_at: '2026-12-11'
---

## Modernizing Architecture in PHP 8.3 with Readonly Classes and DNF Types

Legacy PHP codebases often suffer from two major architectural weaknesses: uncontrolled mutable state across service layers and weak type safety in function signatures. With the consolidation of **readonly classes** and **DNF (Disjunctive Normal Form) types** in PHP 8.2 and PHP 8.3, software architects can convert brittle scripts into deterministic, compile-time verified domain models.

### The Problem: Mutable State and Fragile Type Checking

Historically, PHP developers relied on manual setter validation, bloated docblocks, and runtime `instanceof` guards inside method bodies. Over time, these docblocks fell out of sync with code changes, while shared mutable objects introduced race conditions and unexpected state mutations.

```php
// BEFORE: Legacy, mutable code with defensive runtime assertions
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
     * Process payment without strict static guarantees.
     * @param mixed $token
     */
    public function process($token)
    {
        if (!($token instanceof SecurityToken && $token instanceof Stringable) && !is_string($token)) {
            throw new InvalidArgumentException('Invalid token provided');
        }
        // Code susceptible to state mutation
    }
}
```

### The Solution: Readonly Classes and DNF Types Under PSR-12

Declaring an entire service or DTO as `readonly` automatically enforces immutability across all declared properties upon construction. Furthermore, DNF types enable precise contract modeling by combining intersections inside unions, such as `(SecurityToken&Stringable)|string`, eliminating defensive boilerplate.

```php
// AFTER: Clean, immutable, and strictly typed under PSR-12
declare(strict_types=1);

namespace App\Billing;

use App\Security\SecurityToken;
use App\Logging\Loggable;
use Stringable;

/**
 * Immutable payment processor conforming to PSR-12 guidelines.
 */
readonly class PaymentProcessor
{
    public function __construct(
        private GatewayClient $gateway,
        private (Loggable&AuditInterface)|null $logger = null,
        private string $environment = 'production'
    ) {}

    /**
     * Executes settlement verifying token contracts natively.
     *
     * @param (SecurityToken&Stringable)|string $token Cryptographically valid token
     * @return bool Processing outcome
     */
    public function process((SecurityToken&Stringable)|string $token): bool
    {
        $rawToken = (string) $token;
        return $this->gateway->charge($rawToken);
    }
}
```

### Leveraging Code Formatter & Auto-Doc AI

Modern automated refactoring tools leverage these native constructs to:
1. **Enforce PSR-12 Consistency**: Multiline method signatures containing compound DNF types are indented cleanly with one parameter per line.
2. **Generate Precise Auto-Docs**: Static analyzers (PHPStan/Psalm) read native DNF types directly, allowing AI documentation engines to focus on business rules rather than repetitive scalar type descriptions.

### Refactoring Verification Checklist
- Ensure `declare(strict_types=1);` is declared at the very top of each file.
- Convert state-holding DTOs and stateless services into `readonly class`.
- Replace defensive manual conditionals with native DNF type signatures.
- Verify paired braces and parentheses to ensure clean parsing before CI checks.
