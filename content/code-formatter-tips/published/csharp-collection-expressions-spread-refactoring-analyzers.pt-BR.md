---
title: 'C# 12+: Refatoração com Collection Expressions, Spread e Analisadores .NET'
slug: csharp-collection-expressions-spread-refactoring-analyzers
locale: pt-BR
category: Buenas prácticas
meta_description: >-
  Modernize código legado em C# 12+ utilizando Collection Expressions, o
  operador spread e regras de EditorConfig com documentação XML padronizada.
summary: >-
  Substitua inicializações heterogêneas de coleções em C# por Collection
  Expressions unificadas, garantindo melhor legibilidade e conformidade
  arquitetural.
faq:
  - q: Qual o impacto de desempenho do operador spread em coleções grandes?
    a: >-
      Se o tipo propagado implementar interfaces de contagem conhecidas, o
      runtime calcula a capacidade final antecipadamente, mitigando realocações
      sucessivas de memória na heap.
  - q: As Collection Expressions funcionam com tipos Span<T> e ReadOnlySpan<T>?
    a: >-
      Sim. As expressões de coleção suportam spans de forma nativa e podem
      alocar a estrutura diretamente na pilha (stack) quando aplicável,
      maximizando a taxa de transferência.
status: published
published_at: '2026-12-09'
---

## Modernização de Coleções no C# 12 e .NET 8+

Durante muitas versões do .NET, a inicialização de dados foi fragmentada: matrizes exigiam `new T[] { ... }`, listas recorriam a construtores com inicializadores imperativos `new List<T>()` e coleções imutáveis demandavam métodos de fábrica específicos. Essa heterogeneidade amplia a dívida técnica, eleva o ruído em revisões de código e enfraquece a padronização.

O C# 12 introduziu as **Collection Expressions** (`[...]`), complementadas pelo operador spread (`..`). Essa funcionalidade estabelece uma sintaxe unificada para matrizes, listas, conjuntos e spans, permitindo que o compilador selecione caminhos de alocação de alta performance e viabilizando a aplicação rígida de analisadores de código.

### O Padrão Legado a Ser Refatorado

Trechos legados habitualmente acumulam chamadas sequenciais com alocações intermediárias desnecessárias:

```csharp
// Antes: Sintaxe dispersa e propensa a redundâncias
using System;
using System.Collections.Generic;

public class TelemetryPipeline
{
    public List<string> BuildTagList(IEnumerable<string> baseTags, string envTag)
    {
        // Construção manual com múltiplas etapas imperativas
        var tags = new List<string>();
        if (baseTags != null)
        {
            tags.AddRange(baseTags);
        }
        tags.Add(envTag);
        tags.AddRange(new string[] { "tier:production", "region:us-east" });
        return tags;
    }
}
```

Essa abordagem não apenas sobrecarrega a manutenção com parênteses repetidos em chamadas encadeadas, mas também omite metadados vitais de contrato exigidos por ferramentas de documentação automatizada.

### Refatoração Canônica e Contratos XML

Com o suporte de regras como `IDE0300` e `IDE0301`, o código atinge clareza semântica expressiva e tipagem segura:

```csharp
// Depois: Sintaxe declarativa e documentação XML profissional
using System;
using System.Collections.Generic;

namespace Enterprise.Telemetry;

/// <summary>
/// Oferece recursos para composição e padronização de tags de telemetria.
/// </summary>
public sealed class TelemetryPipeline
{
    /// <summary>
    /// Combina tags existentes com identificadores de ambiente e metadados estáticos.
    /// </summary>
    /// <param name="baseTags">Sequência base de identificadores já validados.</param>
    /// <param name="envTag">Tag obrigatória que define o ambiente de execução.</param>
    /// <returns>Uma lista imutável e consolidada contendo todas as tags processadas.</returns>
    /// <exception cref="ArgumentNullException">Disparado quando <paramref name="envTag"/> for nulo.</exception>
    public IReadOnlyList<string> BuildTagList(IEnumerable<string>? baseTags, string envTag)
    {
        ArgumentNullException.ThrowIfNull(envTag);

        // Operador spread aplana sequências evitando alocações intermediárias
        return [.. baseTags ?? [], envTag, "tier:production", "region:us-east"];
    }
}
```

### Governança via EditorConfig

Incorpore as seguintes instruções ao seu arquivo `.editorconfig` para validar o padrão de forma estrita no fluxo de build:

```ini
[*.cs]
dotnet_diagnostic.IDE0300.severity = warning # Use collection expression para arrays
dotnet_diagnostic.IDE0301.severity = warning # Use collection expression para coleções
```

### Lista de Verificação Técnica

- Migre instâncias verbosas de `new List<T>()` e construtores de arrays para `[...]`.
- Utilize o operador spread `..` em vez de `Concat()` ou `AddRange()` procedurais.
- Documente métodos com elementos XML (`<summary>`, `<param>`, `<returns>`, `<exception>`).
- Valide a base de código com o comando `dotnet format` para eliminar desvios visuais.
