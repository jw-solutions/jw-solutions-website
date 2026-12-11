---
title: 'PHP 8.3+: Refatoração com Classes Readonly, Tipos DNF e PSR-12'
slug: php-83-readonly-classes-dnf-types-refactoring
locale: pt-PT
category: Buenas prácticas
meta_description: >-
  Refatore código legado em PHP 8.3 com classes readonly e tipos DNF segundo a
  PSR-12. Construa sistemas imutáveis, seguros e modernos.
summary: >-
  Modernize serviços e DTOs legados no PHP 8.3 através de classes readonly
  imutáveis, tipos DNF e formatação estrita compatível com a norma PSR-12.
faq:
  - q: >-
      Por que razão optar por readonly classes em vez de propriedades
      individuais?
    a: >-
      A nível de classe, a diretiva readonly previne a atribuição de
      propriedades dinâmicas em tempo de execução e assegura imutabilidade
      completa em toda a estrutura do objeto.
  - q: Como é que os tipos DNF beneficiam os analisadores estáticos no PHP 8.3?
    a: >-
      Os tipos DNF fornecem contratos inequívocos que o PHPStan ou o Psalm
      interpretam sem ambiguidades, dispensando anotações complexas e
      redundantes em PHPDoc.
status: published
published_at: '2026-12-11'
---

## Modernização de Arquitetura em PHP 8.3 com Classes Readonly e Tipos DNF

As bases de código legadas em PHP sofrem recorrentemente de dois problemas arquiteturais: a mutabilidade descontrolada do estado dos objetos e a fragilidade das assinaturas de métodos. Com a consolidação das **classes readonly** e dos **tipos DNF (Disjunctive Normal Form)** no PHP 8.2 e PHP 8.3, é viável transformar rotinas frágeis em modelos deterministas e verificáveis estaticamente.

### O Desafio do Código Legado e Validação Manual

Nos sistemas mais antigos, os DTOs e serviços dependiam de métodos de modificação (setters) desnecessários e de inspeções dinâmicas com `instanceof` dentro da lógica de negócio. Isto degradava o desempenho e resultava em blocos PHPDoc obsoletos.

```php
// ANTES: Código legado com mutabilidade e verificações manuais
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
     * Processamento de pagamentos sem garantia estática.
     * @param mixed $token
     */
    public function process($token)
    {
        if (!($token instanceof SecurityToken && $token instanceof Stringable) && !is_string($token)) {
            throw new InvalidArgumentException('Token inválido');
        }
        // Execução sujeita a alterações inadvertidas de estado
    }
}
```

### A Solução: Classes Readonly e Tipos DNF sob a Norma PSR-12

Ao declarar a classe como `readonly`, todas as propriedades tornam-se nativamente imutáveis e impede-se a inserção de propriedades dinâmicas. Em simultâneo, os tipos DNF possibilitam formular uniões com interseções estritas, tais como `(SecurityToken&Stringable)|string`.

```php
// DEPOIS: Arquitetura moderna, imutável e estritamente tipada
declare(strict_types=1);

namespace App\Billing;

use App\Security\SecurityToken;
use App\Logging\Loggable;
use Stringable;

/**
 * Processador de pagamentos imutável estruturado segundo a PSR-12.
 */
readonly class PaymentProcessor
{
    public function __construct(
        private GatewayClient $gateway,
        private (Loggable&AuditInterface)|null $logger = null,
        private string $environment = 'production'
    ) {}

    /**
     * Executa a transação garantindo contratos explícitos.
     *
     * @param (SecurityToken&Stringable)|string $token Identificador verificado
     * @return bool Resultado da liquidação
     */
    public function process((SecurityToken&Stringable)|string $token): bool
    {
        $rawToken = (string) $token;
        return $this->gateway->charge($rawToken);
    }
}
```

### Maximização com Code Formatter & Auto-Doc AI

A adoção de ferramentas automáticas de formatação e documentação permite:
1. **Cumprimento da PSR-12**: Formatação consistente de parâmetros longos em múltiplas linhas com vírgula final.
2. **Documentação Inteligente**: As anotações PHPDoc complementam apenas o contexto de negócio, visto que as restrições técnicas residem na própria assinatura do método.

### Lista de Verificação de Refatoração
- Assegurar a diretiva `declare(strict_types=1);` em cada ficheiro.
- Migrar DTOs e classes sem estado interno para `readonly class`.
- Converter validações manuais de tipo em tipos DNF canónicos.
- Confirmar que parênteses e chavetas de fecho estão corretamente alinhados.
