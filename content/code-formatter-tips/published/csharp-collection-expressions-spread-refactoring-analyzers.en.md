---
title: 'C# 12+: Refactoring with Collection Expressions, Spread, and .NET Analyzers'
slug: csharp-collection-expressions-spread-refactoring-analyzers
locale: en
category: Buenas prácticas
meta_description: >-
  Modernize legacy C# collections using C# 12 collection expressions, spread
  operators, and EditorConfig analyzers with complete XML Documentation
  Comments.
summary: >-
  Learn how to replace scattered legacy collection initializations with unified
  C# 12 collection expressions and structured XML documentation standards.
faq:
  - q: What performance advantage do collection expressions provide?
    a: >-
      Roslyn inspects spread targets at compile time. Whenever inputs implement
      ICollection or Count properties, it precomputes total capacity to
      eliminate redundant array resizing allocations.
  - q: How does this refactoring prevent compiler error CS1026?
    a: >-
      Eliminating nested builder function calls like AddRange() and Concat()
      minimizes parenthesis nesting levels, drastically reducing the risk of
      unmatched closing parenthesis errors.
status: published
published_at: '2026-12-09'
---

## Modernizing Collections in C# 12 and .NET 8+

Across multiple .NET generations, developers relied on fragmented syntaxes to instantiate collections: explicit `new List<T>()` initializers, raw array allocations via `new T[] { ... }`, factory helpers like `ImmutableArray.Create(...)`, and procedural builder routines. This variety clutters repositories, inflates cognitive overhead, and increases formatting inconsistencies across large engineering teams.

C# 12 introduces unified **Collection Expressions** (`[...]`) alongside the spread operator (`..`). This modern idiom standardizes instantiations across arrays, lists, read-only collections, spans, and custom collection builders, enabling Roslyn analyzers to enforce cleaner code while compiler backends optimize internal buffer sizes.

### Identifying Legacy Anti-Patterns

Legacy routines often combine multi-step builder statements, manual boundary checks, and redundant heap reallocations:

```csharp
// Before: Verbose, disparate initialization styles
using System;
using System.Collections.Generic;

public class TelemetryPipeline
{
    public List<string> BuildTagList(IEnumerable<string> baseTags, string envTag)
    {
        // Imperative allocations prone to formatting discrepancies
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

This pattern creates nested invocation chains where missing parentheses easily trigger compilation failures such as `CS1026`, while leaving the resulting public contracts devoid of precise technical documentation.

### Canonical Refactoring with Collection Expressions

By leveraging Microsoft's recommended .NET code analyzers (`IDE0300`, `IDE0301`) and standard XML comments, we transform the pipeline into a concise, declarative structure:

```csharp
// After: Declarative collection expressions with comprehensive XML documentation
using System;
using System.Collections.Generic;

namespace Enterprise.Telemetry;

/// <summary>
/// Provides composition and normalization utilities for telemetry tag streams.
/// </summary>
public sealed class TelemetryPipeline
{
    /// <summary>
    /// Combines baseline tags with active environment markers and static cluster identifiers.
    /// </summary>
    /// <param name="baseTags">The baseline sequence of verified telemetry tags.</param>
    /// <param name="envTag">The active execution environment descriptor.</param>
    /// <returns>A consolidated, read-only collection of formatted telemetry labels.</returns>
    /// <exception cref="ArgumentNullException">Thrown when <paramref name="envTag"/> is <see langword="null"/>.</exception>
    public IReadOnlyList<string> BuildTagList(IEnumerable<string>? baseTags, string envTag)
    {
        ArgumentNullException.ThrowIfNull(envTag);

        // The spread operator seamlessly handles null coalescing and element merging
        return [.. baseTags ?? [], envTag, "tier:production", "region:us-east"];
    }
}
```

### Enforcing Consistency with EditorConfig

Integrate these compiler rules inside your root `.editorconfig` file to enforce uniform formatting across CI/CD workflows:

```ini
[*.cs]
dotnet_diagnostic.IDE0300.severity = warning # Collection initialization can be simplified
dotnet_diagnostic.IDE0301.severity = warning # Use collection expression
```

### Production Quality Checklist

- Replace calls to `new[]`, `new List<T>()`, and `Array.Empty<T>()` with `[]`.
- Flatten inputs using spread expressions (`..`) instead of chaining verbose LINQ operations.
- Document member contracts thoroughly using standard XML documentation tags.
- Verify automated formatting using `dotnet format` to validate code style compliance.
