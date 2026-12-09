---
title: 'C# 12+: Refactoring mit Collection Expressions, Spread und .NET Analyzers'
slug: csharp-collection-expressions-spread-refactoring-analyzers
locale: de
category: Buenas prácticas
meta_description: >-
  Modernisieren Sie Legacy-C#-Code mit Collection Expressions, dem
  Spread-Operator und EditorConfig-Regeln, ergänzt durch präzise
  XML-Dokumentation.
summary: >-
  Vereinheitlichen Sie fragmentierte Collection-Initialisierungen in C# 12+
  mithilfe moderner Collection Expressions und fundierter
  XML-Dokumentationsstandards.
faq:
  - q: Welchen Performance-Nutzen bieten Collection Expressions zur Laufzeit?
    a: >-
      Kann der Compiler die Gesamtlänge der beteiligten Quellen vorab ermitteln,
      wird der interne Puffer direkt mit der finalen Kapazität instanziiert,
      wodurch wiederholtes Neuallozieren entfällt.
  - q: Wie wird der Compiler-Fehler CS1026 durch dieses Muster vermieden?
    a: >-
      Da imperative Methodenaufrufe mit tiefen runden Klammern entfallen und
      durch eine flache Syntax in eckigen Klammern ersetzt werden, sinkt das
      Risiko unausgewogener Klammern erheblich.
status: published
published_at: '2026-12-09'
---

## Modernisierung von Collections in C# 12 und .NET 8+

Über viele .NET-Iterationen hinweg entstanden unterschiedliche syntaktische Ansätze zur Initialisierung von Datenstrukturen: explizite Aufrufe wie `new List<T>()`, Array-Konstruktoren mit `new T[] { ... }`, unveränderliche Factory-Methoden via `ImmutableArray.Create(...)` und prozedurale Hilfsroutinen. Diese Vielfalt erschwert die Lesbarkeit und erhöht die kognitive Belastung bei Code-Reviews.

C# 12 schafft mit **Collection Expressions** (`[...]`) und dem Spread-Operator (`..`) Abhilfe. Dieses Feature standardisiert die Erstellung von Arrays, Listen, Spans und benutzerdefinierten Auflistungen, während Roslyn-Compiler-Optimierungen unnötige Speicherallokationen gezielt reduzieren.

### Erkennung von Legacy-Code

Hierarchisch gewachsene Systeme verwenden häufig schrittweise Initialisierungen mit redundanten Zwischenspeichern:

```csharp
// Vorher: Heterogene und unübersichtliche Initialisierungsmuster
using System;
using System.Collections.Generic;

public class TelemetryPipeline
{
    public List<string> BuildTagList(IEnumerable<string> baseTags, string envTag)
    {
        // Manuelle Konstruktion mit mehrfachen Zuweisungen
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

Dieser Stil ist anfällig für Syntaxfehler wie fehlende schließende Klammern bei geschachtelten Aufrufen und verzichtet meist auf standardisierte XML-Dokumentationsverträge.

### Kanonisches Refactoring mit Collection Expressions

Unter Berücksichtigung der offiziellen .NET-Regeln (`IDE0300`, `IDE0301`) und vollständiger XML-Dokumentation wird die Methode kompakt und typsicher gestaltet:

```csharp
// Nachher: Deklarative Collection Expressions mit präzisen XML-Kommentaren
using System;
using System.Collections.Generic;

namespace Enterprise.Telemetry;

/// <summary>
/// Stellt Funktionen zur Konsolidierung und Normalisierung von Telemetrie-Tags bereit.
/// </summary>
public sealed class TelemetryPipeline
{
    /// <summary>
    /// Führt grundlegende Tags mit Umgebungskennungen und statischen Systemparametern zusammen.
    /// </summary>
    /// <param name="baseTags">Die Ausgangssequenz validierter Telemetrie-Tags.</param>
    /// <param name="envTag">Die Bezeichnung der aktuellen Laufzeitumgebung.</param>
    /// <returns>Eine optimierte, schreibgeschützte Auflistung aller aggregierten Tags.</returns>
    /// <exception cref="ArgumentNullException">Wird ausgelöst, wenn <paramref name="envTag"/> null ist.</exception>
    public IReadOnlyList<string> BuildTagList(IEnumerable<string>? baseTags, string envTag)
    {
        ArgumentNullException.ThrowIfNull(envTag);

        // Der Spread-Operator integriert Elemente effizient ohne temporäre Zwischenlisten
        return [.. baseTags ?? [], envTag, "tier:production", "region:us-east"];
    }
}
```

### Standardisierung über EditorConfig

Integrieren Sie die folgenden Diagnoseeinstellungen in Ihre `.editorconfig`, um diesen Standard in CI/CD-Pipelines durchzusetzen:

```ini
[*.cs]
dotnet_diagnostic.IDE0300.severity = warning # Collection-Ausdruck für Arrays verwenden
dotnet_diagnostic.IDE0301.severity = warning # Collection-Ausdruck für Auflistungen verwenden
```

### Technische Checkliste

- Ersetzen Sie `new List<T>()` und `new T[] { }` durch eckige Klammern `[...]`.
- Nutzen Sie den Spread-Operator `..` anstelle verschachtelter `AddRange`- oder `Concat`-Aufrufe.
- Ergänzen Sie öffentliche Methoden mit XML-Tags (`<summary>`, `<param>`, `<returns>`).
- Prüfen Sie das Repository regelmäßig mittels `dotnet format` auf Einhaltung der Richtlinien.
