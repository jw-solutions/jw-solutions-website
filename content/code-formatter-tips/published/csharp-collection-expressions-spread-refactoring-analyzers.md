---
title: 'C# 12+: Refactorización con Collection Expressions, Spread y .NET Analyzers'
slug: csharp-collection-expressions-spread-refactoring-analyzers
date: '2026-12-09'
language: csharp
author: JW Solutions
category: Buenas prácticas
meta_description: >-
  Moderniza colecciones legadas en C# 12+ usando Collection Expressions, el
  operador spread y reglas de EditorConfig con documentación XML profesional.
summary: >-
  Aprende a reemplazar sintaxis heterogéneas de inicialización de colecciones en
  C# por Collection Expressions unificadas y documentadas con estándares XML
  modernos.
related_fix_slug: csharp-cs1026-closing-parenthesis-expected
interactive_snippet: >-
  public static ReadOnlySpan<int> CombineThresholds(ReadOnlySpan<int> standard,
  ReadOnlySpan<int> custom)

  {
      // Expresión de colección de C# 12+ con operador spread (..)
      int[] combined = [.. standard, 0, .. custom];
      return combined.AsSpan();
  }
faq:
  - q: >-
      ¿Qué ventaja de rendimiento ofrecen las collection expressions sobre
      AddRange?
    a: >-
      El compilador calcula o estima la capacidad total antes de inicializar la
      estructura subyacente, reduciendo realocaciones en el heap y permitiendo
      al runtime optimizar el acceso a memoria con Spans.
  - q: ¿Cómo evita esta sintaxis el error CS1026 (closing parenthesis expected)?
    a: >-
      Al sustituir llamadas encadenadas y anidadas a métodos como Concat() o
      AddRange() por corchetes declarativos, se elimina la sobrecarga de
      paréntesis profundos propensa a errores tipográficos.
status: published
published_at: '2026-12-09'
---

## Modernización de Colecciones en C# 12 y .NET 8+

Durante años, el ecosistema C# acumuló múltiples mecanismos para inicializar secuencias de datos: llamadas explícitas a `new List<T>()`, constructores de arreglos `new T[] { ... }`, métodos auxiliares `ImmutableArray.Create(...)` y builders imperativos. Esta dispersión sintáctica incrementa la carga cognitiva, genera inconsistencias de formato y dificulta el análisis estático automatizado.

Con la llegada de C# 12 y las directrices de .NET 8/9, las **Collection Expressions** (`[...]`) junto con el operador de propagación (*spread operator* `..`) unifican la instanciación de arreglos, listas, spans y tipos inmutables bajo una sintaxis predecible, optimizada por el compilador para evitar asignaciones innecesarias.

### Diagnóstico del Código Legado

El código heredado suele combinar múltiples llamadas de concatenación imperativa, verificaciones nulas manuales y duplicación de asignaciones en el montículo (*heap*):

```csharp
// Antes: Inicialización heterogénea y costosa
using System;
using System.Collections.Generic;

public class TelemetryPipeline
{
    public List<string> BuildTagList(IEnumerable<string> baseTags, string envTag)
    {
        // Creación imperativa y verbose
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

Este patrón presenta tres problemas clave: vulnerabilidad a errores por omisión de paréntesis de cierre en invocaciones anidadas, fragmentación del estilo según las preferencias de cada desarrollador y falta de contratos explícitos documentados.

### Refactorización Canónica con Collection Expressions

Al aplicar reglas de analizadores .NET (`IDE0300` e `IDE0301`) y directrices de `EditorConfig`, el código se transforma en una estructura declarativa y eficiente:

```csharp
// Después: Expresiones de colección unificadas y contratos documentados
using System;
using System.Collections.Generic;

namespace Enterprise.Telemetry;

/// <summary>
/// Provee mecanismos de composición y normalización para etiquetas de observabilidad.
/// </summary>
public sealed class TelemetryPipeline
{
    /// <summary>
    /// Combina las etiquetas base con parámetros del entorno y marcas estáticas del sistema.
    /// </summary>
    /// <param name="baseTags">Secuencia inicial de etiquetas validadas.</param>
    /// <param name="envTag">Identificador de entorno de ejecución activo.</param>
    /// <returns>Una lista optimizada e inmutable de etiquetas de auditoría.</returns>
    /// <exception cref="ArgumentNullException">Se lanza cuando <paramref name="envTag"/> es nulo.</exception>
    public IReadOnlyList<string> BuildTagList(IEnumerable<string>? baseTags, string envTag)
    {
        ArgumentNullException.ThrowIfNull(envTag);

        // Sintaxis compacta con spread operator evaluada eficientemente por el runtime
        return [.. baseTags ?? [], envTag, "tier:production", "region:us-east"];
    }
}
```

### Reglas de EditorConfig y Auto-Documentación

Para garantizar consistencia en pipelines de integración continua, configura `.editorconfig` con severidad estricta:

```ini
[*.cs]
dotnet_diagnostic.IDE0300.severity = warning # Use collection expression for array
dotnet_diagnostic.IDE0301.severity = warning # Use collection expression for collection
```

### Checklist de Verificación

- Reemplaza `new T[] { }` y `new List<T> { }` por la sintaxis concisa `[ ... ]`.
- Aprovecha el operador spread (`..`) para aplanar colecciones intermedias sin llamar a `Concat` o `AddRange`.
- Documenta cada método público con etiquetas XML estándar (`<summary>`, `<param>`, `<returns>`, `<exception>`).
- Valida que los analizadores de Roslyn no emitan advertencias durante la compilación en modo Release.
