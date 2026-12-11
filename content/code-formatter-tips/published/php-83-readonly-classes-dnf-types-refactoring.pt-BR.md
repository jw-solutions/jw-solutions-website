---
title: 'PHP 8.3+: Refatoração com Classes Readonly, Tipos DNF e PSR-12'
slug: php-83-readonly-classes-dnf-types-refactoring
locale: pt-BR
category: Buenas prácticas
meta_description: >-
  Refatore código legado em PHP 8.3 com classes readonly e tipos DNF sob PSR-12.
  Crie arquiteturas robustas, imutáveis e fortemente tipadas.
summary: >-
  Modernize serviços e DTOs legados no PHP 8.3 usando classes readonly
  imutáveis, tipos DNF (Forma Normal Disjuntiva) e formatação rigorosa PSR-12.
faq:
  - q: Qual é a principal vantagem de usar readonly classes no PHP 8.3?
    a: >-
      A declaração readonly na classe inteira bloqueia propriedades dinâmicas e
      torna todas as propriedades imutáveis após a instanciação, evitando
      efeitos colaterais e código repetitivo.
  - q: O que caracteriza os tipos DNF no PHP moderno?
    a: >-
      DNF (Forma Normal Disjuntiva) permite combinar tipos de interseção dentro
      de uniões, como (A&B)|C, permitindo criar contratos estritos sem
      necessidade de criar interfaces artificiais intermediárias.
status: published
published_at: '2026-12-11'
---

## Modernização de Arquitetura em PHP 8.3 com Classes Readonly e Tipos DNF

Sistemas legados em PHP frequentemente sofrem com dois gargalos: mutabilidade descontrolada de propriedades em classes de serviço e falta de validações estruturadas nos tipos de argumentos. Com a maturidade das **classes readonly** e o suporte completo a **tipos DNF (Disjunctive Normal Form)** no PHP 8.2 e PHP 8.3, é possível elevar a robustez do software a níveis corporativos.

### O Problema do Estado Mutável e Tipagem Fraca

No código legado, objetos de transferência de dados (DTOs) e serviços acumulam mutações laterais imprevistas. Os desenvolvedores eram forçados a escrever validações manuais com `instanceof` e blocos de documentação PHPDoc prolixos que rapidamente ficavam desatualizados.

```php
// ANTES: Código legado com validação manual e risco de mutação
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
     * Processamento de pagamento sem garantias estáticas de tipo.
     * @param mixed $token
     */
    public function process($token)
    {
        if (!($token instanceof SecurityToken && $token instanceof Stringable) && !is_string($token)) {
            throw new InvalidArgumentException('Token inválido');
        }
        // Estado mutável e vulnerável a efeitos colaterais
    }
}
```

### A Solução: Classes Readonly e Tipos DNF com PSR-12

Transformar a classe em `readonly` assegura que nenhuma propriedade seja alterada após o construtor. Paralelamente, os tipos DNF permitem expressar regras como `(SecurityToken&Stringable)|string`, eliminando de vez código defensivo desnecessário no início dos métodos.

```php
// DEPOIS: Arquitetura moderna, imutável e estritamente tipada
declare(strict_types=1);

namespace App\Billing;

use App\Security\SecurityToken;
use App\Logging\Loggable;
use Stringable;

/**
 * Processador de pagamentos imutável em conformidade com PSR-12.
 */
readonly class PaymentProcessor
{
    public function __construct(
        private GatewayClient $gateway,
        private (Loggable&AuditInterface)|null $logger = null,
        private string $environment = 'production'
    ) {}

    /**
     * Executa a cobrança com verificação estrita em tempo de compilação.
     *
     * @param (SecurityToken&Stringable)|string $token Token assinado ou chave bruta
     * @return bool Resultado da operação
     */
    public function process((SecurityToken&Stringable)|string $token): bool
    {
        $rawToken = (string) $token;
        return $this->gateway->charge($rawToken);
    }
}
```

### Integração com Code Formatter & Auto-Doc AI

Ao aplicar ferramentas modernas de automação:
1. **Padronização PSR-12**: Métodos com tipos DNF complexos são automaticamente quebrados em múltiplas linhas identadas com precisão.
2. **Documentação Viva**: Geradores inteligentes de PHPDoc extraem contratos diretamente da sintaxe da linguagem, prevenindo divergências entre documentação e código.

### Checklist de Verificação da Refatoração
- Adicionar `declare(strict_types=1);` no início de todos os arquivos refatorados.
- Definir classes de serviço e DTOs como `readonly class`.
- Substituir verificações manuais de `instanceof` por tipos DNF nativos.
- Garantir o balanceamento de chaves e parênteses para evitar erros de sintaxe.
