---
title: 'C# 12+: Refactoring con Collection Expressions, Spread e Analizzatori .NET'
slug: csharp-collection-expressions-spread-refactoring-analyzers
locale: it
category: Buenas prácticas
meta_description: >-
  Modernizza le collezioni legacy in C# 12+ con Collection Expressions,
  operatore spread e regole EditorConfig, corredate da commenti di
  documentazione XML.
summary: >-
  Impara a convertire l'inizializzazione frammentata di collezioni in C#
  adottando le Collection Expressions di C# 12 e la documentazione XML formale.
faq:
  - q: Quale vantaggio computazionale offre l'uso dell'operatore spread?
    a: >-
      Roslyn esamina i tipi coinvolti e, se presentano proprietà di conteggio
      note, calcola in anticipo la dimensione finale evitando continui
      ridimensionamenti del buffer.
  - q: In che modo questo refactoring previene l'errore CS1026?
    a: >-
      Sostituendo metodi imperativi aperti con parentesi tonde multiple con una
      notazione sintetica tra parentesi quadre, si azzera la possibilità di
      omettere parentesi di chiusura.
status: published
published_at: '2026-12-09'
---

## Modernizzazione delle Collezioni in C# 12 e .NET 8+

Nello sviluppo C# storico, l'inizializzazione di sequenze di dati risultava disomogenea: allocazioni di array con `new T[] { ... }`, costruttori espliciti `new List<T>()`, helper per collezioni immutabili e pattern procedurali complessi. Questa eterogeneità appesantisce il codice e complica l'analisi statica della qualità del software.

C# 12 uniforma queste strutture introducendo le **Collection Expressions** (`[...]`) e l'operatore di propagazione (*spread operator* `..`). Questa sintassi fornisce un costrutto comune per array, liste, insiemi e span, permettendo al compilatore di ottimizzare l'allocazione delle risorse in memoria.

### Analisi del Pattern Legacy

Il codice datato presenta spesso blocchi imperativi con verifiche manuali e riallocazioni superflue:

```csharp
// Prima: Inizializzazioni disomogenee e verbose
using System;
using System.Collections.Generic;

public class TelemetryPipeline
{
    public List<string> BuildTagList(IEnumerable<string> baseTags, string envTag)
    {
        // Costruzione imperativa soggetta a inconsistenze di formato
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

Questo approccio rischia di generare errori di compilazione dovuti alla mancata chiusura di parentesi nelle chiamate nidificate e trascura l'adozione di documentazione strutturata.

### Refactoring Canonico con Collection Expressions

Applicando gli analizzatori ufficiali di .NET (`IDE0300`, `IDE0301`) e documentando con XML Comments, il codice guadagna eleganza ed efficienza:

```csharp
// Dopo: Sintassi dichiarativa uniforme e documentazione XML completa
using System;
using System.Collections.Generic;

namespace Enterprise.Telemetry;

/// <summary>
/// Fornisce meccanismi di composizione e normalizzazione per i tag di telemetria.
/// </summary>
public sealed class TelemetryPipeline
{
    /// <summary>
    /// Unisce i tag di base con i parametri dell'ambiente corrente e identificatori di sistema.
    /// </summary>
    /// <param name="baseTags">Sequenza di tag di telemetria convalidati in ingresso.</param>
    /// <param name="envTag">Identificativo dell'ambiente operativo in esecuzione.</param>
    /// <returns>Una collezione ottimizzata in sola lettura contenente i tag normalizzati.</returns>
    /// <exception cref="ArgumentNullException">Generata quando <paramref name="envTag"/> risulta nullo.</exception>
    public IReadOnlyList<string> BuildTagList(IEnumerable<string>? baseTags, string envTag)
    {
        ArgumentNullException.ThrowIfNull(envTag);

        // Lo spread operator unifica le sequenze minimizzando le allocazioni nell'heap
        return [.. baseTags ?? [], envTag, "tier:production", "region:us-east"];
    }
}
```

### Configurazione delle Regole su EditorConfig

Includi queste istruzioni nel file `.editorconfig` di progetto per validare i requisiti nelle pipeline di integrazione continua:

```ini
[*.cs]
dotnet_diagnostic.IDE0300.severity = warning # Usa espressione di collezione per array
dotnet_diagnostic.IDE0301.severity = warning # Usa espressione di collezione per collezioni
```

### Checklist di Conformità

- Sostituisci le invocazioni `new List<T>()` e `new T[]` con le parentesi quadre `[...]`.
- Adotta l'operatore spread `..` al posto di chiamate manuali a `AddRange` o `Concat`.
- Documenta ogni membro esposto con i tag XML standard (`<summary>`, `<param>`, `<returns>`).
- Esegui regolarmente `dotnet format` per garantire l'uniformità visiva e sintattica del codice.
