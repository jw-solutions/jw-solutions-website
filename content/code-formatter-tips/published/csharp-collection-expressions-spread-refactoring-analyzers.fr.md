---
title: >-
  C# 12+ : Refactorisation avec Collection Expressions, Spread et Analyseurs
  .NET
slug: csharp-collection-expressions-spread-refactoring-analyzers
locale: fr
category: Buenas prácticas
meta_description: >-
  Modernisez le code C# hérité avec les Collection Expressions, l'opérateur
  spread et les règles EditorConfig documentées avec XML Documentation Comments.
summary: >-
  Découvrez comment unifier l'initialisation de collections disparates en C# 12+
  grâce aux Collection Expressions et aux commentaires XML structurés.
faq:
  - q: Les Collection Expressions améliorent-elles les performances mémoire ?
    a: >-
      Oui. Le compilateur Roslyn évalue la taille des collections sources dès
      que possible, évitant ainsi les redimensionnements successifs et réduisant
      la pression sur le garbage collector.
  - q: Comment cette syntaxe réduit-elle le risque d'erreur CS1026 ?
    a: >-
      En remplaçant les chaînes d'appels de méthodes à parenthèses multiples par
      des crochets simples, le risque de déséquilibre de parenthèses est
      drastiquement réduit.
status: published
published_at: '2026-12-09'
---

## Modernisation des Collections en C# 12 et .NET 8+

Au fil des évolutions du langage C#, l'instanciation de collections s'est fragmentée : syntaxe de tableaux `new T[] { ... }`, listes génériques via `new List<T>()`, constructeurs d'usines immutables et méthodes impératives. Cette disparité nuit à la lisibilité et complique l'automatisation des revues de code.

C# 12 résout cette dette technique avec les **Collection Expressions** (`[...]`) et l'opérateur de décomposition (*spread operator* `..`). Cette approche fournit une syntaxe universelle pour les listes, tableaux, spans et types immuables, tout en offrant au compilateur l'opportunité d'optimiser les allocations mémoire.

### Diagnostic du Code Hérité

Le code hérité s'appuie fréquemment sur des blocs verbeux comportant de multiples réallocations sur le tas (*heap*) :

```csharp
// Avant : Initialisation hétérogène et verbeuse
using System;
using System.Collections.Generic;

public class TelemetryPipeline
{
    public List<string> BuildTagList(IEnumerable<string> baseTags, string envTag)
    {
        // Construction impérative générant du bruit syntaxique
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

Ces structures provoquent régulièrement des erreurs de parenthèses manquantes dans les chaînes d'appels imbriqués et manquent souvent de documentation standardisée.

### Refactorisation Déclarative et Documentation XML

Grâce aux règles de compilation (`IDE0300`, `IDE0301`) et aux balises XML formelles, le code devient concis et auto-documenté :

```csharp
// Après : Expressions de collection unifiées et documentation XML exhaustive
using System;
using System.Collections.Generic;

namespace Enterprise.Telemetry;

/// <summary>
/// Fournit des utilitaires d'agrégation et de normalisation pour les étiquettes de télémétrie.
/// </summary>
public sealed class TelemetryPipeline
{
    /// <summary>
    /// Combine les étiquettes de base avec les paramètres d'environnement et les métadonnées système.
    /// </summary>
    /// <param name="baseTags">Séquence initiale d'étiquettes validées.</param>
    /// <param name="envTag">Identifiant représentant l'environnement d'exécution actif.</param>
    /// <returns>Une collection en lecture seule optimisée contenant l'ensemble des balises agrégées.</returns>
    /// <exception cref="ArgumentNullException">Levée lorsque <paramref name="envTag"/> est null.</exception>
    public IReadOnlyList<string> BuildTagList(IEnumerable<string>? baseTags, string envTag)
    {
        ArgumentNullException.ThrowIfNull(envTag);

        // L'opérateur spread regroupe les éléments de manière fluide et performante
        return [.. baseTags ?? [], envTag, "tier:production", "region:us-east"];
    }
}
```

### Application des Règles via EditorConfig

Insérez ces directives dans votre fichier `.editorconfig` afin d'assurer l'homogénéité du code au sein des pipelines CI/CD :

```ini
[*.cs]
dotnet_diagnostic.IDE0300.severity = warning # Utiliser une expression de collection pour les tableaux
dotnet_diagnostic.IDE0301.severity = warning # Utiliser une expression de collection pour les collections
```

### Liste de Contrôle Technique

- Remplacez systématiquement `new List<T>()` et `new[]` par la notation `[...]`.
- Utilisez l'opérateur spread `..` au lieu d'enchaîner des appels à `AddRange` ou `Concat`.
- Documentez exhaustivement vos méthodes publiques avec des balises XML (`<summary>`, `<param>`, `<returns>`).
- Exécutez régulièrement la commande `dotnet format` pour valider l'adhérence aux conventions.
