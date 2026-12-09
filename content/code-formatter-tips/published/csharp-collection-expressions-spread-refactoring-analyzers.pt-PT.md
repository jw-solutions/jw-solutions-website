---
title: 'C# 12+: Refatoração com Collection Expressions, Spread e Analisadores .NET'
slug: csharp-collection-expressions-spread-refactoring-analyzers
locale: pt-PT
category: Buenas prácticas
meta_description: >-
  Modernize código legado em C# 12+ com Collection Expressions, operador spread
  e regras de EditorConfig acompanhadas de documentação XML completa.
summary: >-
  Substitua a inicialização dispersa de coleções em C# pela sintaxe unificada de
  Collection Expressions, elevando os padrões de qualidade de software.
faq:
  - q: O operador spread aloca novos objetos intermédios durante a execução?
    a: >-
      Não. Sempre que possível, o compilador avalia o tamanho total das fontes e
      preenche o destino de forma direta, reduzindo a criação desnecessária de
      coleções temporárias.
  - q: Como é que esta sintaxe previne erros de compilação como o CS1026?
    a: >-
      Ao prescindir de chamadas encadeadas repletas de parênteses curvos,
      minimiza-se a probabilidade de esquecer um parêntesis de fecho durante a
      composição de coleções.
status: published
published_at: '2026-12-09'
---

## Modernização de Coleções em C# 12 e .NET 8+

Ao longo dos anos, o desenvolvimento em C# acumulou diversas formas de inicializar coleções: inicializadores com `new List<T>()`, alocação de vetores através de `new T[] { ... }`, métodos utilitários como `ImmutableArray.Create(...)` e código imperativo complexo. Esta variedade prejudica a uniformidade da base de código e dificulta a manutenção em equipas multidisciplinares.

Com o C# 12 e o .NET 8/9, as **Collection Expressions** (`[...]`) e o operador spread (`..`) introduzem uma sintaxe universal, permitindo construir vetores, listas e spans com clareza máxima e otimizações automáticas efetuadas pelo compilador.

### Identificação do Padrão Legado

O código herdado frequentemente recorre a instanciações encadeadas e verificações manuais de valores nulos:

```csharp
// Antes: Sintaxe redundante e inicializações fragmentadas
using System;
using System.Collections.Generic;

public class TelemetryPipeline
{
    public List<string> BuildTagList(IEnumerable<string> baseTags, string envTag)
    {
        // Alocação sequencial com múltiplos passos imperativos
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

Este estilo potencia o surgimento de erros de parêntesis em invocações complexas e carece de anotações formais para geração automática de documentação técnica.

### Refatoração Canónica com Collection Expressions

Apoiando-se nos analisadores oficiais (`IDE0300`, `IDE0301`) e nas anotações XML, obtemos um resultado conciso e robusto:

```csharp
// Depois: Sintaxe declarativa e anotações XML completas
using System;
using System.Collections.Generic;

namespace Enterprise.Telemetry;

/// <summary>
/// Fornece funcionalidades de composição e normalização de etiquetas de telemetria.
/// </summary>
public sealed class TelemetryPipeline
{
    /// <summary>
    /// Combina as etiquetas de base com parâmetros de ambiente e identificadores estáticos.
    /// </summary>
    /// <param name="baseTags">Sequência de etiquetas previamente validadas.</param>
    /// <param name="envTag">Identificador do ambiente de execução atual.</param>
    /// <returns>Uma lista imutável e otimizada de etiquetas de monitorização.</returns>
    /// <exception cref="ArgumentNullException">Lançada se <paramref name="envTag"/> for nulo.</exception>
    public IReadOnlyList<string> BuildTagList(IEnumerable<string>? baseTags, string envTag)
    {
        ArgumentNullException.ThrowIfNull(envTag);

        // O operador spread integra elementos preservando a eficiência da memória
        return [.. baseTags ?? [], envTag, "tier:production", "region:us-east"];
    }
}
```

### Configuração de Regras no EditorConfig

Adicione estas diretivas ao ficheiro `.editorconfig` para garantir validação homogénea no servidor de integração contínua:

```ini
[*.cs]
dotnet_diagnostic.IDE0300.severity = warning # Usar collection expression para matrizes
dotnet_diagnostic.IDE0301.severity = warning # Usar collection expression para coleções
```

### Checklist de Verificação

- Substitua invocações a `new List<T>()` e `new[]` por expressões entre parênteses retos `[...]`.
- Utilize o operador spread `..` para unificar coleções sem encadeamentos de `AddRange`.
- Documente rigorosamente cada método público com etiquetas XML descritivas.
- Execute `dotnet format` para garantir conformidade estilística imediata.
