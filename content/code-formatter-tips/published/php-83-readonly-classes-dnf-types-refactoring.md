---
title: 'PHP 8.3+: Refactorización con Clases Readonly, Tipos DNF y PHPDoc Riguroso'
slug: php-83-readonly-classes-dnf-types-refactoring
date: '2026-12-11'
language: php
author: JW Solutions
category: Buenas prácticas
meta_description: >-
  Aprende a refactorizar servicios legados en PHP 8.3 usando clases readonly y
  tipos DNF bajo PSR-12 para crear arquitecturas limpias y seguras.
summary: >-
  Moderniza modelos de dominio y capas de servicio legadas en PHP 8.3 mediante
  clases inmutables 'readonly', tipos de Forma Normal Disyuntiva (DNF) y
  estándares PSR-12.
related_fix_slug: php-parse-error-unclosed-brace
interactive_snippet: |-
  declare(strict_types=1);

  namespace App\Billing;

  use Stringable;

  readonly class InvoiceProcessor
  {
      public function __construct(
          private string $tenantId,
          private (TransactionHandler&Loggable)|null $handler = null
      ) {}

      public function execute((Stringable&SecurityToken)|string $token): bool
      {
          return strlen((string)$token) > 0;
      }
  }
faq:
  - q: >-
      ¿Qué ventajas ofrecen las clases readonly sobre las propiedades readonly
      individuales?
    a: >-
      Una clase readonly garantiza que ninguna propiedad pueda ser modificada
      tras su construcción y prohíbe la adición de propiedades dinámicas,
      asegurando inmutabilidad estricta sin necesidad de marcar cada atributo
      individualmente.
  - q: ¿Qué son los tipos DNF en PHP 8.2/8.3 y cuándo deben usarse?
    a: >-
      DNF (Forma Normal Disyuntiva) permite combinar tipos de intersección
      dentro de uniones, como (A&B)|C. Deben usarse cuando un método acepta o
      bien una clase con múltiples contratos específicos, o bien un tipo
      alternativo como string o null.
status: published
published_at: '2026-12-11'
---

## Modernización de Arquitectura en PHP 8.3 con Clases Readonly y Tipos DNF

El código legado en PHP suele sufrir de dos debilidades estructurales críticas: la mutabilidad descontrolada del estado interno de los objetos y la falta de restricciones formales de tipos en los parámetros. Con la introducción madura de **clases readonly** y la consolidación de los **tipos DNF (Disjunctive Normal Form)** en PHP 8.2 y PHP 8.3, podemos transformar código frágil en modelos de dominio deterministas y seguros en tiempo de compilación.

### El Problema del Estado Mutable y Tipado Débil

En versiones anteriores de PHP, los servicios y DTOs dependían de convenciones manuales, getters y setters verbosos, o verificaciones manuales mediante `instanceof` dentro de los métodos. Esto generaba efectos secundarios inesperados (mutabilidad no controlada) y docblocks desincronizados que mentían sobre las verdaderas dependencias del componente.

```php
// ANTES: Código legado frágil, mutable y con validaciones manuales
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
     * Procesa la transacción sin garantías de contrato estricto.
     * @param mixed $token
     */
    public function process($token)
    {
        if (!($token instanceof SecurityToken && $token instanceof Stringable) && !is_string($token)) {
            throw new InvalidArgumentException('Token inválido');
        }
        // Lógica expuesta a mutación
    }
}
```

### La Solución: Clases Readonly y Tipos DNF bajo PSR-12

Al declarar una clase completa como `readonly`, todas las propiedades se convierten automáticamente en inmutables tras su inicialización en el constructor, previniendo estados inconsistentes. Además, los tipos DNF permiten combinar intersecciones y uniones formales como `(TokenInterface&LoggableInterface)|string`, eliminando defensas manuales en el cuerpo de la función.

```php
// DESPUÉS: Modelo moderno, inmutable y estrictamente tipado
declare(strict_types=1);

namespace App\Billing;

use App\Security\SecurityToken;
use App\Logging\Loggable;
use Stringable;

/**
 * Servicio inmutable para procesamiento de liquidaciones bajo estándar PSR-12.
 */
readonly class PaymentProcessor
{
    public function __construct(
        private GatewayClient $gateway,
        private (Loggable&AuditInterface)|null $logger = null,
        private string $environment = 'production'
    ) {}

    /**
     * Ejecuta el cobro garantizando token firmado o cadena criptográfica.
     *
     * @param (SecurityToken&Stringable)|string $token Identificador verificado
     * @return bool Estado de la transacción
     */
    public function process((SecurityToken&Stringable)|string $token): bool
    {
        $rawToken = (string) $token;
        return $this->gateway->charge($rawToken);
    }
}
```

### Integración con Code Formatter & Auto-Doc AI

Al ejecutar herramientas modernas de auto-documentación y formateo:
1. **Alineación PSR-12**: Los parámetros multilínea con tipos complejos se formatean con un parámetro por línea y coma final.
2. **Sincronización PHPDoc**: Los analizadores estáticos (PHPStan/Psalm) reconocen las expresiones DNF nativas, requiriendo solo anotaciones semánticas de contexto empresarial.

### Checklist de Verificación para Refactorización
- ¿Se activó `declare(strict_types=1);` al inicio de cada archivo?
- ¿Se reemplazaron las comprobaciones manuales `instanceof` con tipos DNF nativos?
- ¿Se marcaron los Value Objects y DTOs como `readonly class`?
- ¿Se validó el cierre sintáctico de llaves y paréntesis para evitar errores de parseo?
